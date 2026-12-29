import { after, NextResponse } from "next/server";
import { readJson, route } from "@/lib/api";
import { clientIp } from "@/lib/rateLimit";
import { requestPasswordReset } from "@/services/password.service";

export const POST = route(async (req) => {
  after(await requestPasswordReset(await readJson(req), clientIp(req)));
  return NextResponse.json({ message: "If an account uses that email, a reset link is on its way." });
});
