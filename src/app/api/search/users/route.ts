import { NextResponse } from "next/server";
import { route, viewerId } from "@/lib/api";
import { searchUsers } from "@/services/user.service";

export const GET = route(async (req) =>
  NextResponse.json({ items: await searchUsers(req.nextUrl.searchParams.get("q") ?? "", await viewerId(req)) }),
);
