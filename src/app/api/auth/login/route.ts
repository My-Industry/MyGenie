import { readJson, route, sessionResponse, sessionToken } from "@/lib/api";
import { destroySession } from "@/lib/auth";
import { clientIp } from "@/lib/rateLimit";
import { login } from "@/services/auth.service";
import { getMe } from "@/services/user.service";

export const POST = route(async (req) => {
  const userId = await login(await readJson(req), clientIp(req));
  await destroySession(sessionToken(req));
  return sessionResponse(req, userId, { user: await getMe(userId) });
});
