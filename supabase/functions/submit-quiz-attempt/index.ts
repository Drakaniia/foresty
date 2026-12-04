// Server-authoritative quiz scoring, daily 300pt cap, streak + freeze, and 1,000pt -> 1 real tree allocation.
import {
  CORS_HEADERS,
  DAILY_TREE_POINTS_CAP,
  POINTS_PER_CORRECT,
  POINTS_PER_TREE,
  createServiceClient,
  json,
  requireAuthUser,
} from "../_shared/utils.ts";

interface AnswerInput {
  question_id: string;
  selected_index: number;
}

interface SubmitBody {
  category_id: string;
  answers: AnswerInput[];
  rewarded_ad_watched?: boolean;
  site_id?: string;
}

function daysBetweenUtc(prevDateStr: string, todayStr: string): number {
  const prev = Date.parse(`${prevDateStr}T00:00:00Z`);
  const curr = Date.parse(`${todayStr}T00:00:00Z`);
  return Math.round((curr - prev) / 86_400_000);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const service = createServiceClient();
  const user = await requireAuthUser(req, service);
  if (!user) return json({ error: "Unauthorized" }, 401);

  let body: SubmitBody;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  if (!body.category_id || !Array.isArray(body.answers) || body.answers.length === 0 || body.answers.length > 20) {
    return json({ error: "category_id and 1..20 answers are required" }, 400);
  }

  const questionIds = Array.from(new Set(body.answers.map((a) => a.question_id)));
  const { data: questions, error: qErr } = await service
    .from("quiz_questions")
    .select("id, correct_index")
    .eq("category_id", body.category_id)
    .in("id", questionIds);

  if (qErr || !questions || questions.length === 0) {
    return json({ error: "No valid questions found for category" }, 400);
  }

  const correctById = new Map(questions.map((q) => [q.id, q.correct_index]));
  const scoredIds = new Set<string>();
  let score = 0;
  for (const ans of body.answers) {
    if (scoredIds.has(ans.question_id) || !Number.isInteger(ans.selected_index)) continue;
    scoredIds.add(ans.question_id);
    if (correctById.get(ans.question_id) === ans.selected_index) score += 1;
  }

  const { data: stats, error: statsErr } = await service
    .from("user_stats")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (statsErr || !stats) return json({ error: "User stats missing" }, 404);

  const now = new Date();
  const todayUtc = now.toISOString().slice(0, 10);
  const resetDateUtc = new Date(stats.daily_points_reset_at).toISOString().slice(0, 10);
  const dailyEarnedBefore = resetDateUtc === todayUtc ? stats.daily_points_earned : 0;

  const basePoints = score * POINTS_PER_CORRECT;
  const rawPoints = body.rewarded_ad_watched ? basePoints * 2 : basePoints;
  const remainingCap = Math.max(0, DAILY_TREE_POINTS_CAP - dailyEarnedBefore);
  const treePointsAwarded = Math.min(rawPoints, remainingCap);
  const overflowXp = Math.max(0, rawPoints - treePointsAwarded);

  // Streak + automatic Streak Freeze rollover
  let currentStreak = stats.current_streak_days;
  let freezes = stats.streak_freezes_available;
  let freezeUsed = false;

  const weeklyQuota = stats.subscription_tier === "seedling" ? 1 : 2;
  const daysSinceFreezeReset = Math.floor((now.getTime() - Date.parse(stats.streak_freezes_reset_at)) / 86_400_000);
  let nextFreezeResetAt = stats.streak_freezes_reset_at;
  if (daysSinceFreezeReset >= 7) {
    freezes = weeklyQuota;
    nextFreezeResetAt = now.toISOString();
  }

  if (!stats.last_activity_date) {
    currentStreak = 1;
  } else {
    const gap = daysBetweenUtc(stats.last_activity_date, todayUtc);
    if (gap === 1) {
      currentStreak += 1;
    } else if (gap === 2 && freezes > 0) {
      freezes -= 1;
      freezeUsed = true;
      currentStreak += 1;
    } else if (gap > 1) {
      currentStreak = 1;
    }
  }

  const newPointsRaw = stats.points_balance + treePointsAwarded;
  const treesUnlocked = Math.floor(newPointsRaw / POINTS_PER_TREE);
  const newPointsBalance = newPointsRaw % POINTS_PER_TREE;

  await service.from("quiz_attempts").insert({
    user_id: user.id,
    category_id: body.category_id,
    question_ids: questionIds,
    score,
    points_awarded: treePointsAwarded,
    rewarded_ad_watched: Boolean(body.rewarded_ad_watched),
  });

  await service.from("user_seen_questions").upsert(
    questionIds.map((qid) => ({ user_id: user.id, question_id: qid })),
    { onConflict: "user_id,question_id" },
  );

  if (treesUnlocked > 0) {
    const { data: profile } = await service.from("profiles").select("preferred_site_id").eq("id", user.id).single();
    let targetSiteId = body.site_id ?? profile?.preferred_site_id ?? null;
    if (!targetSiteId) {
      const { data: fallbackSite } = await service
        .from("planting_sites")
        .select("id")
        .eq("is_recommended", true)
        .limit(1)
        .single();
      targetSiteId = fallbackSite?.id ?? null;
    }

    if (targetSiteId) {
      const { data: openBatch } = await service
        .from("planting_batches")
        .select("id")
        .eq("site_id", targetSiteId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      await service.from("tree_allocations").insert({
        user_id: user.id,
        site_id: targetSiteId,
        batch_id: openBatch?.id ?? null,
        source: "quiz_pool",
        tree_count: treesUnlocked,
        amount_php: 0,
      });
    }
  }

  const { error: updateErr } = await service
    .from("user_stats")
    .update({
      points_balance: newPointsBalance,
      xp_balance: stats.xp_balance + rawPoints + overflowXp,
      daily_points_earned: dailyEarnedBefore + treePointsAwarded,
      daily_points_reset_at: resetDateUtc === todayUtc ? stats.daily_points_reset_at : now.toISOString(),
      total_trees_planted: stats.total_trees_planted + treesUnlocked,
      current_streak_days: currentStreak,
      longest_streak_days: Math.max(stats.longest_streak_days, currentStreak),
      streak_freezes_available: freezes,
      streak_freezes_reset_at: nextFreezeResetAt,
      last_activity_date: todayUtc,
      updated_at: now.toISOString(),
    })
    .eq("user_id", user.id);

  if (updateErr) return json({ error: "Failed to persist stats" }, 500);

  return json({
    score,
    total_questions: body.answers.length,
    tree_points_awarded: treePointsAwarded,
    xp_overflow: overflowXp,
    points_balance: newPointsBalance,
    trees_unlocked: treesUnlocked,
    current_streak_days: currentStreak,
    streak_freeze_used: freezeUsed,
    daily_points_remaining: Math.max(0, DAILY_TREE_POINTS_CAP - (dailyEarnedBefore + treePointsAwarded)),
  });
});
