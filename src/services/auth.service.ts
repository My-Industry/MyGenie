import { hash, verify } from "@node-rs/argon2";
import { User } from "@/models/User";
import { rateLimit } from "@/lib/rateLimit";
import { AppError } from "@/utils/errors";
import { loginSchema, parse, registerSchema } from "@/utils/validation";

// The library's default algorithm is Argon2id; these are OWASP's recommended costs.
export const ARGON = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

let dummyHash: Promise<string> | undefined;

export async function register(input: unknown, ip: string | null): Promise<string> {
  if (ip) await rateLimit(`register:ip:${ip}`, 10, 3600);
  else await rateLimit("register:global", 200, 3600);

  const data = parse(registerSchema, input);
  const taken = await User.findOne({ $or: [{ username: data.username }, { email: data.email }] }).lean();
  if (taken) throw duplicate(taken.username === data.username ? "username" : "email");

  try {
    const user = await User.create({
      username: data.username,
      email: data.email,
      fullName: data.fullName || data.username,
      isPrivate: data.accountType === "private",
      passwordHash: await hash(data.password, ARGON),
    });
    return user._id.toString();
  } catch (error) {
    // Unique index: covers two registrations racing past the check above.
    const e = error as { code?: number; keyPattern?: Record<string, unknown> };
    if (e.code === 11000) throw duplicate(e.keyPattern?.email ? "email" : "username");
    throw error;
  }
}

function duplicate(field: "username" | "email") {
  const message = field === "username" ? "That username is taken" : "That email is already registered";
  return new AppError(409, message, { [field]: message });
}

export async function login(input: unknown, ip: string | null): Promise<string> {
  if (ip) await rateLimit(`login:ip:${ip}`, 30, 900);
  const { identifier, password } = parse(loginSchema, input);

  const query = identifier.includes("@") ? { email: identifier } : { username: identifier };
  const user = await User.findOne(query).select("+passwordHash").lean();
  // Keyed on the account, so switching between username and email buys no extra attempts.
  await rateLimit(`login:account:${user?._id ?? identifier}`, 10, 900);

  // Verify against a dummy hash for unknown users so timing does not reveal which accounts exist.
  dummyHash ??= hash("not-a-real-password", ARGON);
  const ok = await verify(user?.passwordHash ?? (await dummyHash), password);
  if (!user || !ok) throw new AppError(401, "Incorrect username, email or password");
  return user._id.toString();
}
