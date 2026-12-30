import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { listContributions } from "@/services/contribution.service";

export const GET = route(async (req) =>
  NextResponse.json({ items: await listContributions(await requireUserId(req)) }),
);
