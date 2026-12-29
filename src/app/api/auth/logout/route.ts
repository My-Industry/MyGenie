import { NextResponse } from "next/server";
import { route, sessionToken } from "@/lib/api";
import { destroySession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const POST = route(async (req) => {
  await destroySession(sessionToken(req));
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
});
