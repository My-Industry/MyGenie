import { NextResponse } from "next/server";
import { route, viewerId } from "@/lib/api";
import { getProfile } from "@/services/user.service";

export const GET = route<{ user: string }>(async (req, { user }) =>
  NextResponse.json({ profile: await getProfile(user, await viewerId(req)) }),
);
