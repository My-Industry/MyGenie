import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { countNotifications } from "@/services/contribution.service";

export const GET = route(async (req) => NextResponse.json(await countNotifications(await requireUserId(req))));
