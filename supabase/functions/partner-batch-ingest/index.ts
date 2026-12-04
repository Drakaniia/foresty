// Scoped NGO partner webhook to create/update verified reforestation batches, GPS polygons, and survival updates.
import { CORS_HEADERS, createServiceClient, json, sha256Hex } from "../_shared/utils.ts";

const VALID_STATUSES = new Set(["pledged", "nursery", "planted", "verified"]);

interface BatchIngestBody {
  site_slug: string;
  partner_batch_code: string;
  target_trees: number;
  planted_trees: number;
  status: string;
  geojson_polygon?: Record<string, unknown>;
  survival_rate_pct?: number;
  field_photos?: { url: string; caption?: string; taken_at?: string }[];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const rawKey = req.headers.get("x-partner-key") ?? "";
  if (rawKey.length < 16) return json({ error: "Missing partner API key" }, 401);

  const service = createServiceClient();
  const keyHash = await sha256Hex(rawKey);

  const { data: partner } = await service
    .from("partners")
    .select("id, name, verified")
    .eq("api_key_hash", keyHash)
    .maybeSingle();

  if (!partner) return json({ error: "Invalid partner key" }, 401);

  const body = await req.json().catch(() => null) as BatchIngestBody | null;
  if (!body || !body.site_slug || !body.partner_batch_code || !VALID_STATUSES.has(body.status)) {
    return json({ error: "Valid site_slug, partner_batch_code, and status are required" }, 400);
  }
  if (!Number.isInteger(body.target_trees) || body.target_trees <= 0 || !Number.isInteger(body.planted_trees) || body.planted_trees < 0) {
    return json({ error: "Tree counts must be valid non-negative integers" }, 400);
  }
  if (body.survival_rate_pct !== undefined && (body.survival_rate_pct < 0 || body.survival_rate_pct > 100)) {
    return json({ error: "survival_rate_pct must be between 0 and 100" }, 400);
  }

  // Enforce partner owns the target planting site
  const { data: site } = await service
    .from("planting_sites")
    .select("id")
    .eq("slug", body.site_slug)
    .eq("partner_id", partner.id)
    .maybeSingle();

  if (!site) return json({ error: "Site not found for this partner" }, 403);

  const { data: batch, error } = await service
    .from("planting_batches")
    .upsert(
      {
        site_id: site.id,
        partner_batch_code: body.partner_batch_code,
        target_trees: body.target_trees,
        planted_trees: body.planted_trees,
        status: body.status,
        geojson_polygon: body.geojson_polygon ?? null,
        survival_rate_pct: body.survival_rate_pct ?? null,
        field_photos: body.field_photos ?? [],
        planted_at: body.status === "planted" || body.status === "verified" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "partner_batch_code" },
    )
    .select("id, partner_batch_code, status")
    .single();

  if (error) return json({ error: "Failed to upsert planting batch" }, 500);
  return json({ ok: true, batch });
});
