// Syncs RevenueCat subscription entitlements (seedling / sapling / forest) to user_stats.
import { CORS_HEADERS, createServiceClient, json } from "../_shared/utils.ts";

function resolveTier(entitlements: string[], eventType: string): "seedling" | "sapling" | "forest" {
  if (eventType === "EXPIRATION" || eventType === "REFUND") return "seedling";
  if (entitlements.includes("forest")) return "forest";
  if (entitlements.includes("sapling")) return "sapling";
  return "seedling";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const expectedToken = Deno.env.get("REVENUECAT_WEBHOOK_AUTH");
  const auth = req.headers.get("Authorization") ?? "";
  if (!expectedToken || auth !== `Bearer ${expectedToken}`) {
    return json({ error: "Unauthorized webhook" }, 401);
  }

  const body = await req.json().catch(() => null) as {
    event?: { app_user_id?: string; entitlement_ids?: string[]; type?: string };
  } | null;

  const userId = body?.event?.app_user_id;
  if (!userId) return json({ error: "Missing app_user_id" }, 400);

  const tier = resolveTier(body?.event?.entitlement_ids ?? [], body?.event?.type ?? "");
  const freezes = tier === "seedling" ? 1 : 2;

  const service = createServiceClient();
  const { error } = await service
    .from("user_stats")
    .update({ subscription_tier: tier, streak_freezes_available: freezes, updated_at: new Date().toISOString() })
    .eq("user_id", userId);

  if (error) return json({ error: "Failed to sync tier" }, 500);
  return json({ ok: true, user_id: userId, subscription_tier: tier });
});
