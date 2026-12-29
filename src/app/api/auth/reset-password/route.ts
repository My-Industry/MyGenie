import { NextResponse } from "next/server";
import { readJson, route } from "@/lib/api";
import { clientIp } from "@/lib/rateLimit";
import { resetPassword } from "@/services/password.service";

export const POST = route(async (req) => {
  await resetPassword(await readJson(req), clientIp(req));
  return NextResponse.json({ ok: true });
});
