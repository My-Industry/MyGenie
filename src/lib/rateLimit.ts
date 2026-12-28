import { RateLimit } from "@/models/RateLimit";
import { AppError } from "@/utils/errors";
import { connectDb } from "./mongodb";

/** Fixed-window counter kept in MongoDB, so it holds across server instances and restarts. */
export async function rateLimit(name: string, limit: number, windowSeconds: number): Promise<void> {
  await connectDb();
  const windowMs = windowSeconds * 1000;
  const window = Math.floor(Date.now() / windowMs);
  const resetAt = (window + 1) * windowMs;
  const increment = () =>
    RateLimit.findOneAndUpdate(
      { key: `${name}:${window}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(resetAt) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
  // Two concurrent first requests can race on the upsert; the retry then finds the document.
  const entry = await increment().catch((error) => {
    if (error?.code !== 11000) throw error;
    return increment();
  });
  if (entry!.count > limit) {
    const retryAfter = Math.ceil((resetAt - Date.now()) / 1000);
    throw new AppError(429, "Too many attempts. Please try again later.", undefined, {
      "Retry-After": String(retryAfter),
    });
  }
}

/** Null unless a trusted proxy sets the header: otherwise clients can forge it. */
export function clientIp(req: Request): string | null {
  if (process.env.TRUST_PROXY !== "true") return null;
  return req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || null;
}
