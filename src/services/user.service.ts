import { isValidObjectId } from "mongoose";
import { Follow } from "@/models/Follow";
import { User, type UserDoc } from "@/models/User";
import { Wish } from "@/models/Wish";
import { connectDb } from "@/lib/mongodb";
import type { Me, Page, Profile, UserListItem, UserSummary } from "@/types";
import { AppError, notFound } from "@/utils/errors";
import { PAGE_SIZE } from "@/utils/pagination";
import { parse, profileSchema } from "@/utils/validation";
import { assertOwnImage, releaseImage } from "./upload.service";
import { visibleTo } from "./visibility";

type UserRow = Pick<UserDoc, "username" | "fullName" | "profileImage"> & { _id: import("mongoose").Types.ObjectId };

export const toSummary = (u: UserRow): UserSummary => ({
  id: String(u._id),
  username: u.username,
  fullName: u.fullName ?? "",
  profileImage: u.profileImage ?? null,
});

export async function getMe(id: string): Promise<Me> {
  await connectDb();
  const user = await User.findById(id).lean();
  if (!user) throw notFound("User");
  return { ...toSummary(user), email: user.email, bio: user.bio ?? "" };
}

export async function updateProfile(userId: string, input: unknown): Promise<Me> {
  const data = parse(profileSchema, input);
  await assertOwnImage(userId, data.profileImage);
  const before = await User.findByIdAndUpdate(userId, { $set: data }).lean();
  if (!before) throw notFound("User");
  if (data.profileImage !== undefined && before.profileImage !== data.profileImage) {
    await releaseImage(before.profileImage);
  }
  return getMe(userId);
}

export async function getProfile(username: string, viewerId: string | null): Promise<Profile> {
  await connectDb();
  const user = await User.findOne({ username: username.toLowerCase() }).lean();
  if (!user) throw notFound("User");
  const id = String(user._id);
  const isFollowing = Boolean(viewerId && (await Follow.exists({ followerId: viewerId, followingId: id })));
  const [followersCount, followingCount, wishesCount] = await Promise.all([
    Follow.countDocuments({ followingId: id }),
    Follow.countDocuments({ followerId: id }),
    // Counts only what this viewer may see, so the number cannot reveal hidden wishes.
    Wish.countDocuments({ userId: id, ...visibleTo(viewerId, id, isFollowing) }),
  ]);
  return {
    ...toSummary(user),
    bio: user.bio ?? "",
    isSelf: viewerId === id,
    isFollowing,
    followersCount,
    followingCount,
    wishesCount,
  };
}

async function requireTarget(id: string) {
  await connectDb();
  if (!isValidObjectId(id) || !(await User.exists({ _id: id }))) throw notFound("User");
}

export async function follow(followerId: string, targetId: string) {
  if (followerId === targetId.toLowerCase()) throw new AppError(400, "You cannot follow yourself");
  await requireTarget(targetId);
  try {
    // Upsert makes repeat follows a no-op; the unique index covers concurrent ones.
    await Follow.updateOne(
      { followerId, followingId: targetId },
      { $setOnInsert: { followerId, followingId: targetId } },
      { upsert: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
  }
  return { following: true };
}

export async function unfollow(followerId: string, targetId: string) {
  await requireTarget(targetId);
  await Follow.deleteOne({ followerId, followingId: targetId });
  return { following: false };
}

export async function decorate(users: UserRow[], viewerId: string | null): Promise<UserListItem[]> {
  const followed = viewerId
    ? await Follow.find({ followerId: viewerId, followingId: { $in: users.map((u) => u._id) } }).lean()
    : [];
  const set = new Set(followed.map((f) => String(f.followingId)));
  return users.map((u) => ({
    ...toSummary(u),
    isFollowing: set.has(String(u._id)),
    isSelf: String(u._id) === viewerId,
  }));
}

export async function listConnections(
  userId: string,
  direction: "followers" | "following",
  viewerId: string | null,
  cursor?: string | null,
): Promise<Page<UserListItem>> {
  await requireTarget(userId);
  if (cursor && !isValidObjectId(cursor)) throw new AppError(400, "Invalid cursor");
  const [match, other] =
    direction === "followers" ? (["followingId", "followerId"] as const) : (["followerId", "followingId"] as const);
  const rows = await Follow.find({ [match]: userId, ...(cursor ? { _id: { $lt: cursor } } : {}) })
    .sort({ _id: -1 })
    .limit(PAGE_SIZE + 1)
    .lean();
  const page = rows.slice(0, PAGE_SIZE);
  const users = await User.find({ _id: { $in: page.map((r) => r[other]) } }).lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));
  const ordered = page.map((r) => byId.get(String(r[other]))).filter((u) => u !== undefined);
  return {
    items: await decorate(ordered, viewerId),
    nextCursor: rows.length > PAGE_SIZE ? String(page.at(-1)!._id) : null,
  };
}

export async function searchUsers(query: string, viewerId: string | null): Promise<UserListItem[]> {
  await connectDb();
  const q = query.trim().toLowerCase().replace(/^@/, "");
  // Usernames are [a-z0-9_] only, so anything else cannot match and nothing needs escaping.
  if (q && !/^[a-z0-9_]{1,30}$/.test(q)) return [];
  // People search is for finding others, so the viewer is left out.
  const others = viewerId ? { _id: { $ne: viewerId } } : {};
  const users = q
    ? await User.find({ ...others, username: { $regex: `^${q}` } }).sort({ username: 1 }).limit(20).lean()
    : await User.find(others).sort({ createdAt: -1 }).limit(8).lean();
  return decorate(users, viewerId);
}
