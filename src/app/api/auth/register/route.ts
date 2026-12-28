import { NextResponse } from "next/server";
import { readJson, route } from "@/lib/api";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE, sessionCookieOptions } from "@/lib/auth";
import { clientIp } from "@/lib/rateLimit";
import { register } from "@/services/auth.service";
import { getMe } from "@/services/user.service";

export const POST = route(async (req) => {
  const userId = await register(await readJson(req), clientIp(req));
  const res = NextResponse.json({ user: await getMe(userId) }, { status: 201 });
  res.cookies.set(SESSION_COOKIE, await createSession(userId), { ...sessionCookieOptions, maxAge: SESSION_MAX_AGE });
  return res;
});
