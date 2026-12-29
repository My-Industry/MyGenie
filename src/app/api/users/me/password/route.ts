import { NextResponse } from "next/server";
import { readJson, requireUserId, route, sessionToken } from "@/lib/api";
import { changePassword } from "@/services/password.service";

export const POST = route(async (req) => {
  const userId = await requireUserId(req);
  await changePassword(userId, await readJson(req), sessionToken(req)!);
  return NextResponse.json({ ok: true });
});
