import { NextResponse } from "next/server";
import { readJson, requireUserId, route } from "@/lib/api";
import { answerContribution, getContribution, withdrawContribution } from "@/services/contribution.service";

export const GET = route<{ id: string }>(async (req, { id }) =>
  NextResponse.json(await getContribution(id, await requireUserId(req))),
);
export const PATCH = route<{ id: string }>(async (req, { id }) => {
  const userId = await requireUserId(req);
  return NextResponse.json(await answerContribution(id, userId, await readJson(req)));
});
export const DELETE = route<{ id: string }>(async (req, { id }) =>
  NextResponse.json(await withdrawContribution(id, await requireUserId(req))),
);
