import { NextResponse } from "next/server";
import { route, viewerId } from "@/lib/api";
import { getExplore } from "@/services/feed.service";

export const GET = route(async (req) => {
  const q = req.nextUrl.searchParams;
  return NextResponse.json(await getExplore(await viewerId(req), q.get("category"), q.get("cursor")));
});
