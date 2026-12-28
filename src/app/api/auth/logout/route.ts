import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { destroySession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const POST = route(async (req) => {
  await destroySession(req.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
});
