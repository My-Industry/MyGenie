import { NextResponse } from "next/server";
import { route, viewerId } from "@/lib/api";
import { getProfile } from "@/services/user.service";
import { listUserWishes } from "@/services/wish.service";

export const GET = route<{ user: string }>(async (req, { user }) => {
  const viewer = await viewerId(req);
  const profile = await getProfile(user, viewer);
  return NextResponse.json(await listUserWishes(profile.id, viewer, req.nextUrl.searchParams.get("cursor")));
});
