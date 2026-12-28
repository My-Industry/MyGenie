import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { getFeed } from "@/services/feed.service";

export const GET = route(async (req) =>
  NextResponse.json(await getFeed(await requireUserId(req), req.nextUrl.searchParams.get("cursor"))),
);
