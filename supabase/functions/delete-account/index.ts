// Mandatory App Store / Google Play in-app permanent account deletion.
import { CORS_HEADERS, createServiceClient, json, requireAuthUser } from "../_shared/utils.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const service = createServiceClient();
  const user = await requireAuthUser(req, service);
  if (!user) return json({ error: "Unauthorized" }, 401);

  const { error } = await service.auth.admin.deleteUser(user.id);
  if (error) return json({ error: "Failed to delete account" }, 500);

  return json({ deleted: true });
});
