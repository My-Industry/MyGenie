import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { listConnections } from "@/services/user.service";

export const GET = route<{ user: string }>(async (req, { user }) => {
  const viewer = await requireUserId(req);
  return NextResponse.json(await listConnections(user, "following", viewer, req.nextUrl.searchParams.get("cursor")));
});
