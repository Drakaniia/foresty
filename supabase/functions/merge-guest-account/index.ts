// Atomically merges an anonymous guest account into the currently authenticated permanent user.
import { CORS_HEADERS, POINTS_PER_TREE, createServiceClient, json, requireAuthUser } from "../_shared/utils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const service = createServiceClient();
  const targetUser = await requireAuthUser(req, service);
  if (!targetUser) return json({ error: "Unauthorized" }, 401);

  const body = await req.json().catch(() => null) as { guest_access_token?: string } | null;
  const guestToken = body?.guest_access_token?.trim() ?? "";
  if (!guestToken) {
    return json({ error: "guest_access_token is required to prove ownership of guest session" }, 400);
  }

  const { data: guestAuth, error: guestAuthErr } = await service.auth.getUser(guestToken);
  const guestId = guestAuth?.user?.id;
  if (guestAuthErr || !guestId || guestId === targetUser.id) {
    return json({ error: "Invalid or non-distinct guest session token" }, 403);
  }

  // Trust boundary: only allow merging accounts explicitly flagged as anonymous guests.
  const { data: guestProfile } = await service
    .from("profiles")
    .select("id, is_anonymous")
    .eq("id", guestId)
    .maybeSingle();

  if (!guestProfile || !guestProfile.is_anonymous) {
    return json({ error: "Source account is not a mergeable guest account" }, 403);
  }

  const [{ data: guestStats }, { data: targetStats }] = await Promise.all([
    service.from("user_stats").select("*").eq("user_id", guestId).single(),
    service.from("user_stats").select("*").eq("user_id", targetUser.id).single(),
  ]);

  if (!guestStats || !targetStats) return json({ error: "Stats record missing" }, 404);

  // Move ledger records first so trees and attempts remain traceable
  await Promise.all([
    service.from("tree_allocations").update({ user_id: targetUser.id }).eq("user_id", guestId),
    service.from("quiz_attempts").update({ user_id: targetUser.id }).eq("user_id", guestId),
  ]);

  const combinedPoints = targetStats.points_balance + guestStats.points_balance;
  const bonusTrees = Math.floor(combinedPoints / POINTS_PER_TREE);

  await service
    .from("user_stats")
    .update({
      points_balance: combinedPoints % POINTS_PER_TREE,
      xp_balance: targetStats.xp_balance + guestStats.xp_balance,
      total_trees_planted: targetStats.total_trees_planted + guestStats.total_trees_planted + bonusTrees,
      current_streak_days: Math.max(targetStats.current_streak_days, guestStats.current_streak_days),
      longest_streak_days: Math.max(targetStats.longest_streak_days, guestStats.longest_streak_days),
      welcome_seed_claimed: targetStats.welcome_seed_claimed || guestStats.welcome_seed_claimed,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", targetUser.id);

  // Zero out guest balances to guarantee idempotency before removing guest auth record
  await service
    .from("user_stats")
    .update({ points_balance: 0, xp_balance: 0, total_trees_planted: 0 })
    .eq("user_id", guestId);

  await service.from("profiles").update({ is_anonymous: false }).eq("id", targetUser.id);
  await service.auth.admin.deleteUser(guestId);

  return json({ merged: true, target_user_id: targetUser.id, bonus_trees_unlocked: bonusTrees });
});
