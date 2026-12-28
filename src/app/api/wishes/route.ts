import { NextResponse } from "next/server";
import { readJson, requireUserId, route } from "@/lib/api";
import { createWish } from "@/services/wish.service";

export const POST = route(async (req) => {
  const userId = await requireUserId(req);
  return NextResponse.json({ wish: await createWish(userId, await readJson(req)) }, { status: 201 });
});
