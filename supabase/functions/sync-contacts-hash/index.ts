// Privacy-preserving friend discovery via client-hashed SHA-256 phone numbers. Strictly blocked for minors.
import { CORS_HEADERS, createServiceClient, json, requireAuthUser } from "../_shared/utils.ts";

const SHA256_RE = /^[a-f0-9]{64}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const service = createServiceClient();
  const user = await requireAuthUser(req, service);
  if (!user) return json({ error: "Unauthorized" }, 401);

  const { data: me } = await service.from("profiles").select("is_minor, sync_contacts_enabled").eq("id", user.id).single();
  if (!me || me.is_minor) {
    return json({ error: "Contact sync is disabled for users under 13" }, 403);
  }

  const body = await req.json().catch(() => null) as { phone_hashes?: string[] } | null;
  const hashes = Array.isArray(body?.phone_hashes)
    ? Array.from(new Set(body.phone_hashes.map((h) => String(h).toLowerCase()).filter((h) => SHA256_RE.test(h)))).slice(0, 500)
    : [];

  if (hashes.length === 0) return json({ matches: [] });

  // Match only non-minor, visible profiles; raw contact hashes are never persisted
  const { data: matches } = await service
    .from("profiles")
    .select("id, first_name, last_name, avatar_url")
    .in("phone_hash", hashes)
    .eq("is_minor", false)
    .eq("profile_visibility", "visible")
    .neq("id", user.id);

  return json({
    matches: (matches ?? []).map((m) => ({
      user_id: m.id,
      display_name: [m.first_name, m.last_name].filter(Boolean).join(" ") || "Eco Planter",
      avatar_url: m.avatar_url,
    })),
  });
});
