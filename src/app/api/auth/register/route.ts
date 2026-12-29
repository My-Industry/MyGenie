import { readJson, route, sessionResponse } from "@/lib/api";
import { clientIp } from "@/lib/rateLimit";
import { register } from "@/services/auth.service";
import { getMe } from "@/services/user.service";

export const POST = route(async (req) => {
  const userId = await register(await readJson(req), clientIp(req));
  return sessionResponse(req, userId, { user: await getMe(userId) }, 201);
});
