import { NextResponse } from "next/server";
import { readJson, requireUserId, route } from "@/lib/api";
import { sendMessage } from "@/services/contribution.service";

export const POST = route<{ id: string }>(async (req, { id }) => {
  const userId = await requireUserId(req);
  return NextResponse.json(await sendMessage(id, userId, await readJson(req)), { status: 201 });
});
