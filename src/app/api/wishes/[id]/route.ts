import { NextResponse } from "next/server";
import { readJson, requireUserId, route, viewerId } from "@/lib/api";
import { deleteWish, getWish, updateWish } from "@/services/wish.service";

export const GET = route<{ id: string }>(async (req, { id }) =>
  NextResponse.json({ wish: await getWish(id, await viewerId(req)) }),
);

export const PATCH = route<{ id: string }>(async (req, { id }) => {
  const userId = await requireUserId(req);
  return NextResponse.json({ wish: await updateWish(id, userId, await readJson(req)) });
});

export const DELETE = route<{ id: string }>(async (req, { id }) => {
  await deleteWish(id, await requireUserId(req));
  return NextResponse.json({ ok: true });
});
