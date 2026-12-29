import { createHash, randomBytes } from "node:crypto";
import { Session } from "@/models/Session";
import { connectDb } from "./mongodb";

export const SESSION_COOKIE = "mg_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

// Only a hash of the token is stored, so a database leak does not leak live sessions.
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string): Promise<string> {
  await connectDb();
  const token = randomBytes(32).toString("base64url");
  await Session.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_MAX_AGE * 1000),
  });
  return token;
}

export async function getSessionUserId(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  await connectDb();
  const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
  return session ? session.userId.toString() : null;
}

export async function destroySession(token: string | undefined | null): Promise<void> {
  if (!token) return;
  await connectDb();
  await Session.deleteOne({ tokenHash: hashToken(token) });
}
