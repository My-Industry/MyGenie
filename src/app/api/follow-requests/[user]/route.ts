import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { answerFollowRequest } from "@/services/user.service";

export const POST = route<{ user: string }>(async (req, { user }) =>
  NextResponse.json(await answerFollowRequest(await requireUserId(req), user, true)),
);
export const DELETE = route<{ user: string }>(async (req, { user }) =>
  NextResponse.json(await answerFollowRequest(await requireUserId(req), user, false)),
);
