import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { chipIn } from "@/services/contribution.service";

export const POST = route<{ id: string }>(async (req, { id }) =>
  NextResponse.json(await chipIn(id, await requireUserId(req))),
);
