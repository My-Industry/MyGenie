import { createHash, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { Session } from "@/models/Session";
import { User } from "@/models/User";
import { hashToken } from "@/lib/auth";
import { canSendMail, sendMail } from "@/lib/mailer";
import { rateLimit } from "@/lib/rateLimit";
import { AppError } from "@/utils/errors";
import { changePasswordSchema, forgotPasswordSchema, parse, resetPasswordSchema } from "@/utils/validation";
import { ARGON } from "./auth.service";

const RESET_MINUTES = 60;

// Never built from the request's Host header: a forged one would send the token to an attacker.
function appUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.APP_URL || (vercel ? `https://${vercel}` : "http://localhost:4000")).replace(/\/+$/, "");
}

/**
 * Checks the request and returns the slow part, to run after the response has gone, so that
 * neither the reply nor its timing shows whether an account exists.
 */
export async function requestPasswordReset(input: unknown, ip: string | null): Promise<() => Promise<void>> {
  if (ip) await rateLimit(`forgot:ip:${ip}`, 10, 3600);
  else await rateLimit("forgot:global", 100, 3600);
  const { email } = parse(forgotPasswordSchema, input);
  if (!canSendMail()) throw new AppError(503, "Password reset by email is not set up yet");
  await rateLimit(`forgot:email:${createHash("sha256").update(email).digest("hex")}`, 3, 3600);

  return async () => {
    const token = randomBytes(32).toString("base64url");
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { resetTokenHash: hashToken(token), resetExpiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) } },
    ).lean();
    if (!user) return;
    // The token goes after "#", which browsers do not send to servers, so it stays out of logs.
    await sendMail(
      user.email,
      "Reset your MyGenie password",
      `Hi ${user.fullName || user.username},\n\nOpen this link to choose a new password:\n${appUrl()}/reset-password#${token}\n\n` +
        `It works once and expires in ${RESET_MINUTES} minutes. If you did not ask for it, ignore this email.`,
    );
  };
}

/** Sets a new password from an emailed token and signs the account out everywhere. */
export async function resetPassword(input: unknown, ip: string | null): Promise<void> {
  if (ip) await rateLimit(`reset:ip:${ip}`, 20, 900);
  const { token, password } = parse(resetPasswordSchema, input);
  // Matching and clearing the token in one step means it cannot be used twice.
  const user = await User.findOneAndUpdate(
    { resetTokenHash: hashToken(token), resetExpiresAt: { $gt: new Date() } },
    { $set: { passwordHash: await hash(password, ARGON) }, $unset: { resetTokenHash: 1, resetExpiresAt: 1 } },
  ).lean();
  if (!user) throw new AppError(400, "This reset link is invalid or has expired. Request a new one.");
  await Session.deleteMany({ userId: user._id });
}

/** Changes the password of a signed-in user and signs out their other devices. */
export async function changePassword(userId: string, input: unknown, token: string): Promise<void> {
  await rateLimit(`password:${userId}`, 10, 900);
  const { currentPassword, password } = parse(changePasswordSchema, input);
  const user = await User.findById(userId).select("+passwordHash").lean();
  if (!user || !(await verify(user.passwordHash, currentPassword))) {
    throw new AppError(400, "Current password is incorrect", { currentPassword: "Current password is incorrect" });
  }
  await User.updateOne(
    { _id: userId },
    { $set: { passwordHash: await hash(password, ARGON) }, $unset: { resetTokenHash: 1, resetExpiresAt: 1 } },
  );
  await Session.deleteMany({ userId, tokenHash: { $ne: hashToken(token) } });
}
