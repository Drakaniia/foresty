// Handles PayMongo/Stripe payment confirmation webhooks with HMAC-SHA256 verification and idempotent tree allocation.
import { CORS_HEADERS, PRICE_PER_TREE_PHP, createServiceClient, json, verifyHmacSha256 } from "../_shared/utils.ts";

interface PaymentWebhookPayload {
  payment_ref: string;
  user_id: string;
  frequency: "oneoff" | "monthly";
  allocations: { site_id: string; tree_count: number }[];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const secret = Deno.env.get("PAYMENT_WEBHOOK_SECRET") ?? "";
  const signature = req.headers.get("x-signature") ?? "";
  const rawBody = await req.text();

  if (!(await verifyHmacSha256(rawBody, secret, signature))) {
    return json({ error: "Invalid webhook signature" }, 401);
  }

  let payload: PaymentWebhookPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  if (!payload.payment_ref || !payload.user_id || !Array.isArray(payload.allocations) || payload.allocations.length === 0) {
    return json({ error: "Incomplete payment metadata" }, 400);
  }

  const service = createServiceClient();

  // Idempotency check: skip if already allocated
  const { data: existing } = await service
    .from("tree_allocations")
    .select("id")
    .eq("external_payment_ref", `${payload.payment_ref}:0`)
    .maybeSingle();

  if (existing) return json({ ok: true, idempotent: true });

  const source = payload.frequency === "monthly" ? "gift_monthly" : "gift_oneoff";
  let addedTrees = 0;

  for (let i = 0; i < payload.allocations.length; i++) {
    const item = payload.allocations[i];
    if (!Number.isInteger(item.tree_count) || item.tree_count <= 0) continue;

    const { data: batch } = await service
      .from("planting_batches")
      .select("id")
      .eq("site_id", item.site_id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    await service.from("tree_allocations").insert({
      user_id: payload.user_id,
      site_id: item.site_id,
      batch_id: batch?.id ?? null,
      source,
      tree_count: item.tree_count,
      amount_php: item.tree_count * PRICE_PER_TREE_PHP,
      external_payment_ref: `${payload.payment_ref}:${i}`,
    });
    addedTrees += item.tree_count;
  }

  if (addedTrees > 0) {
    const { data: stats } = await service.from("user_stats").select("total_trees_planted").eq("user_id", payload.user_id).single();
    if (stats) {
      await service
        .from("user_stats")
        .update({ total_trees_planted: stats.total_trees_planted + addedTrees, updated_at: new Date().toISOString() })
        .eq("user_id", payload.user_id);
    }
  }

  return json({ ok: true, trees_allocated: addedTrees });
});
