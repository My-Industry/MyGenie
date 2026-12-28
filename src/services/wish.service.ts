import { isValidObjectId } from "mongoose";
import { Follow } from "@/models/Follow";
import { User } from "@/models/User";
import { Wish, type WishDoc } from "@/models/Wish";
import { connectDb } from "@/lib/mongodb";
import type { Page, UserSummary, WishDTO } from "@/types";
import { AppError, notFound } from "@/utils/errors";
import { afterCursor, encodeCursor, PAGE_SIZE } from "@/utils/pagination";
import { createWishSchema, parse, updateWishSchema } from "@/utils/validation";
import { assertOwnImage, releaseImage } from "./upload.service";
import { toSummary } from "./user.service";
import { visibleTo } from "./visibility";

type WishRow = WishDoc & { _id: import("mongoose").Types.ObjectId; createdAt: Date; updatedAt: Date };

function toDTO(w: WishRow, owner: UserSummary, viewerId: string | null): WishDTO {
  return {
    id: String(w._id),
    type: w.type,
    title: w.title,
    description: w.description ?? "",
    image: w.image ?? null,
    productUrl: w.productUrl ?? null,
    estimatedPrice: w.estimatedPrice ?? null,
    currency: w.currency,
    category: w.category,
    priority: w.priority,
    visibility: w.visibility,
    createdAt: w.createdAt.toISOString(),
    updatedAt: w.updatedAt.toISOString(),
    owner,
    isOwner: owner.id === viewerId,
  };
}

/** Runs a wish query newest-first with cursor pagination. `filter` must already enforce visibility. */
export async function paginateWishes(
  filter: Record<string, unknown>,
  viewerId: string | null,
  cursor?: string | null,
): Promise<Page<WishDTO>> {
  const rows = (await Wish.find({ $and: [filter, afterCursor(cursor)] })
    .sort({ createdAt: -1, _id: -1 })
    .limit(PAGE_SIZE + 1)
    .lean()) as unknown as WishRow[];
  const page = rows.slice(0, PAGE_SIZE);
  const users = await User.find({ _id: { $in: page.map((w) => w.userId) } }).lean();
  const owners = new Map(users.map((u) => [String(u._id), toSummary(u)]));
  const last = page.at(-1);
  return {
    items: page.flatMap((w) => {
      const owner = owners.get(String(w.userId));
      return owner ? [toDTO(w, owner, viewerId)] : [];
    }),
    nextCursor: rows.length > PAGE_SIZE && last ? encodeCursor(last.createdAt, last._id) : null,
  };
}

/** Wishes on one user's profile, filtered to what the viewer may see. */
export async function listUserWishes(ownerId: string, viewerId: string | null, cursor?: string | null) {
  await connectDb();
  const isFollower = Boolean(viewerId && (await Follow.exists({ followerId: viewerId, followingId: ownerId })));
  return paginateWishes({ userId: ownerId, ...visibleTo(viewerId, ownerId, isFollower) }, viewerId, cursor);
}

/** Missing and forbidden wishes both give 404, so private wishes cannot be probed for. */
export async function getWish(id: string, viewerId: string | null): Promise<WishDTO> {
  await connectDb();
  if (!isValidObjectId(id)) throw notFound("Wish");
  const wish = (await Wish.findById(id).lean()) as unknown as WishRow | null;
  if (!wish) throw notFound("Wish");
  const ownerId = String(wish.userId);
  if (viewerId !== ownerId && wish.visibility !== "public") {
    const follows =
      wish.visibility === "followers" &&
      viewerId &&
      (await Follow.exists({ followerId: viewerId, followingId: ownerId }));
    if (!follows) throw notFound("Wish");
  }
  const owner = await User.findById(ownerId).lean();
  if (!owner) throw notFound("Wish");
  return toDTO(wish, toSummary(owner), viewerId);
}

function assertProductUrl(type: string, productUrl: string | null | undefined) {
  if (type === "product" && !productUrl) {
    const message = "A product wish needs a product link";
    throw new AppError(400, message, { productUrl: message });
  }
}

export async function createWish(userId: string, input: unknown): Promise<WishDTO> {
  await connectDb();
  const data = parse(createWishSchema, input);
  assertProductUrl(data.type, data.productUrl);
  await assertOwnImage(userId, data.image);
  const wish = await Wish.create({ ...data, userId });
  return getWish(String(wish._id), userId);
}

/** Loads a wish for modification. Others get the same 404 as for a missing wish. */
async function ownWish(id: string, userId: string) {
  await connectDb();
  const wish = isValidObjectId(id) ? await Wish.findOne({ _id: id, userId }) : null;
  if (!wish) throw notFound("Wish");
  return wish;
}

export async function updateWish(id: string, userId: string, input: unknown): Promise<WishDTO> {
  const wish = await ownWish(id, userId);
  const data = parse(updateWishSchema, input);
  assertProductUrl(data.type ?? wish.type, data.productUrl === undefined ? wish.productUrl : data.productUrl);
  await assertOwnImage(userId, data.image);
  const oldImage = wish.image;
  wish.set(data);
  await wish.save();
  if (oldImage !== wish.image) await releaseImage(oldImage);
  return getWish(id, userId);
}

export async function deleteWish(id: string, userId: string) {
  const wish = await ownWish(id, userId);
  await wish.deleteOne();
  await releaseImage(wish.image);
}
