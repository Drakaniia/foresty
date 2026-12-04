// Validates direct tree gift allocations (PHP 50/tree) and creates a PayMongo/Stripe checkout session payload.
import { CORS_HEADERS, PRICE_PER_TREE_PHP, createServiceClient, json, requireAuthUser } from "../_shared/utils.ts";

interface AllocationItem {
  site_id: string;
  tree_count: number;
}

interface GiftCheckoutBody {
  frequency: "oneoff" | "monthly";
  allocations: AllocationItem[];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const service = createServiceClient();
  const user = await requireAuthUser(req, service);
  if (!user) return json({ error: "Unauthorized" }, 401);

  const body = await req.json().catch(() => null) as GiftCheckoutBody | null;
  if (!body || (body.frequency !== "oneoff" && body.frequency !== "monthly") || !Array.isArray(body.allocations)) {
    return json({ error: "Valid frequency and allocations are required" }, 400);
  }

  const clean = body.allocations.filter((a) => a && typeof a.site_id === "string" && Number.isInteger(a.tree_count) && a.tree_count > 0);
  const totalTrees = clean.reduce((sum, a) => sum + a.tree_count, 0);
  if (clean.length === 0 || totalTrees < 1 || totalTrees > 10_000) {
    return json({ error: "Total trees must be an integer between 1 and 10,000" }, 400);
  }

  const siteIds = Array.from(new Set(clean.map((a) => a.site_id)));
  const { data: validSites } = await service.from("planting_sites").select("id, cost_per_tree_php").in("id", siteIds).eq("is_active", true);
  if (!validSites || validSites.length !== siteIds.length) {
    return json({ error: "One or more selected planting sites are invalid" }, 400);
  }

  const amountPhp = totalTrees * PRICE_PER_TREE_PHP;
  const paymentRef = `foresty_${crypto.randomUUID()}`;

  // shortcut: returns a PayMongo-ready checkout intent when PAYMONGO_SECRET_KEY is unset; wire live PayMongo Checkout API call once merchant credentials exist
  const paymongoKey = Deno.env.get("PAYMONGO_SECRET_KEY");
  if (paymongoKey) {
    const res = await fetch("https://api.paymongo.com/v1/checkout_sessions", {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${paymongoKey}:`)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: {
          attributes: {
            description: `Foresty ${totalTrees} Tree Gift (${body.frequency})`,
            line_items: [{ name: "Philippine Reforestation Tree", amount: PRICE_PER_TREE_PHP * 100, currency: "PHP", quantity: totalTrees }],
            payment_method_types: ["gcash", "paymaya", "card"],
            metadata: { user_id: user.id, payment_ref: paymentRef, frequency: body.frequency, allocations: JSON.stringify(clean) },
          },
        },
      }),
    });
    if (!res.ok) return json({ error: "Payment provider unavailable" }, 502);
    const pm = await res.json();
    return json({ checkout_url: pm?.data?.attributes?.checkout_url, payment_ref: paymentRef, total_trees: totalTrees, amount_php: amountPhp });
  }

  return json({
    mode: "sandbox",
    payment_ref: paymentRef,
    frequency: body.frequency,
    total_trees: totalTrees,
    amount_php: amountPhp,
    allocations: clean,
  });
});
