import { NextResponse } from "next/server";
import { readJson, route } from "@/lib/api";
import {
  createSession, destroySession, SESSION_COOKIE, SESSION_MAX_AGE, sessionCookieOptions,
} from "@/lib/auth";
import { clientIp } from "@/lib/rateLimit";
import { login } from "@/services/auth.service";
import { getMe } from "@/services/user.service";

export const POST = route(async (req) => {
  const userId = await login(await readJson(req), clientIp(req));
  await destroySession(req.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ user: await getMe(userId) });
  res.cookies.set(SESSION_COOKIE, await createSession(userId), { ...sessionCookieOptions, maxAge: SESSION_MAX_AGE });
  return res;
});
