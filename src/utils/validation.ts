import { z } from "zod";
import { CATEGORIES, CURRENCIES, PRIORITIES, VISIBILITIES, WISH_TYPES } from "@/types";
import { AppError } from "./errors";

// Names that would collide with routes such as /api/users/me or /profile/edit.
const RESERVED = new Set(["me", "edit", "admin", "api", "settings"]);

export const LOCAL_IMAGE = /^\/api\/images\/[a-f0-9]{32}\.(jpg|png|webp|gif)$/;

function isHttpUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const httpUrl = z.string().trim().max(2048).refine(isHttpUrl, "Enter a valid http(s) URL");
const imageRef = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => LOCAL_IMAGE.test(v) || isHttpUrl(v), "Upload an image or enter a valid http(s) URL");

/** Empty strings from forms mean "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" ? null : v), schema.nullable()).optional();

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email"));
const newPassword = z.string().min(8, "At least 8 characters").max(128, "At most 128 characters");
const matches = (v: { password: string; confirmPassword: string }) => v.password === v.confirmPassword;
const mismatch = { path: ["confirmPassword"], message: "Passwords do not match" };

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ token: z.string().min(1).max(128), password: newPassword, confirmPassword: z.string() })
  .refine(matches, mismatch);

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(128),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(matches, mismatch);

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,30}$/, "3–30 characters: letters, numbers and underscores")
      .refine((v) => !RESERVED.has(v), "That username is reserved"),
    email,
    password: newPassword,
    confirmPassword: z.string(),
    fullName: z.string().trim().max(80).optional(),
    // Optional so that installed copies of the app that do not ask still work.
    accountType: z.enum(["public", "private"]).default("public"),
  })
  .refine(matches, mismatch);

export const loginSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1, "Enter your username or email").max(254),
  password: z.string().min(1, "Enter your password").max(128),
});

export const profileSchema = z
  .object({
    fullName: z.string().trim().max(80),
    bio: z.string().trim().max(300),
    profileImage: optional(imageRef),
    isPrivate: z.boolean(),
  })
  .partial()
  .strict();

export const messageSchema = z.object({
  text: z.string().trim().min(1, "Write a message").max(1000, "At most 1000 characters"),
});

export const answerSchema = z.object({ status: z.enum(["accepted", "declined"]) });

const wishFields = {
  type: z.enum(WISH_TYPES),
  title: z.string().trim().min(1, "Give your wish a title").max(120),
  description: z.string().trim().max(2000),
  image: optional(imageRef),
  productUrl: optional(httpUrl),
  estimatedPrice: optional(z.coerce.number().min(0, "Price cannot be negative").max(1_000_000_000)),
  currency: z.enum(CURRENCIES),
  category: z.enum(CATEGORIES),
  priority: z.enum(PRIORITIES),
  visibility: z.enum(VISIBILITIES),
};

export const createWishSchema = z
  .object({
    ...wishFields,
    type: wishFields.type.default("manual"),
    description: wishFields.description.default(""),
    currency: wishFields.currency.default("INR"),
    category: wishFields.category.default("Other"),
    priority: wishFields.priority.default("want"),
    visibility: wishFields.visibility.default("followers"),
  })
  .strict();

// No defaults here: a partial update must not reset fields it does not mention.
export const updateWishSchema = z.object(wishFields).partial().strict();

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[issue.path.join(".") || "form"] ??= issue.message;
  throw new AppError(400, Object.values(fields)[0] ?? "Invalid input", fields);
}
