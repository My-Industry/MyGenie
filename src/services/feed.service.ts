import { ACCEPTED, Follow } from "@/models/Follow";
import { User } from "@/models/User";
import { connectDb } from "@/lib/mongodb";
import { CATEGORIES } from "@/types";
import { AppError } from "@/utils/errors";
import { paginateWishes } from "./wish.service";

/** Wishes from followed users, newest first. Private wishes are excluded by the query. */
export async function getFeed(viewerId: string, cursor?: string | null) {
  await connectDb();
  const following = await Follow.distinct("followingId", { followerId: viewerId, ...ACCEPTED });
  return paginateWishes(
    { userId: { $in: following }, visibility: { $in: ["public", "followers"] } },
    viewerId,
    cursor,
  );
}

/** Discovery shows public wishes of public accounts only, to everyone. */
export async function getExplore(viewerId: string | null, category?: string | null, cursor?: string | null) {
  await connectDb();
  if (category && !(CATEGORIES as readonly string[]).includes(category)) {
    throw new AppError(400, "Unknown category");
  }
  const hidden = await User.distinct("_id", { isPrivate: true });
  return paginateWishes(
    { visibility: "public", userId: { $nin: hidden }, ...(category ? { category } : {}) },
    viewerId,
    cursor,
  );
}
