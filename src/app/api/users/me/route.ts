import { NextResponse } from "next/server";
import { readJson, requireUserId, route } from "@/lib/api";
import { getMe, updateProfile } from "@/services/user.service";

export const GET = route(async (req) => NextResponse.json({ user: await getMe(await requireUserId(req)) }));

export const PATCH = route(async (req) => {
  const userId = await requireUserId(req);
  return NextResponse.json({ user: await updateProfile(userId, await readJson(req)) });
});
