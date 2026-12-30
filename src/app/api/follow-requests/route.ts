import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { listFollowRequests } from "@/services/user.service";

export const GET = route(async (req) =>
  NextResponse.json({ items: await listFollowRequests(await requireUserId(req)) }),
);
