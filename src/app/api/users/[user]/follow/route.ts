import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { follow, unfollow } from "@/services/user.service";

export const POST = route<{ user: string }>(async (req, { user }) =>
  NextResponse.json(await follow(await requireUserId(req), user)),
);
export const DELETE = route<{ user: string }>(async (req, { user }) =>
  NextResponse.json(await unfollow(await requireUserId(req), user)),
);
