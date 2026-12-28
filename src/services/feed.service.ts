import { Follow } from "@/models/Follow";
import { connectDb } from "@/lib/mongodb";
import { CATEGORIES } from "@/types";
import { AppError } from "@/utils/errors";
import { paginateWishes } from "./wish.service";

/** Wishes from followed users, newest first. Private wishes are excluded by the query. */
export async function getFeed(viewerId: string, cursor?: string | null) {
  await connectDb();
  const following = await Follow.distinct("followingId", { followerId: viewerId });
  return paginateWishes(
    { userId: { $in: following }, visibility: { $in: ["public", "followers"] } },
    viewerId,
    cursor,
  );
}

/** Discovery shows public wishes only, to everyone. */
export async function getExplore(viewerId: string | null, category?: string | null, cursor?: string | null) {
  await connectDb();
  if (category && !(CATEGORIES as readonly string[]).includes(category)) {
    throw new AppError(400, "Unknown category");
  }
  return paginateWishes({ visibility: "public", ...(category ? { category } : {}) }, viewerId, cursor);
}
