import { isValidObjectId } from "mongoose";
import { ACCEPTED, Follow } from "@/models/Follow";
import { User, type UserDoc } from "@/models/User";
import { Wish } from "@/models/Wish";
import { connectDb } from "@/lib/mongodb";
import type { FollowStatus, Me, Page, Profile, UserListItem, UserSummary } from "@/types";
import { AppError, notFound } from "@/utils/errors";
import { PAGE_SIZE } from "@/utils/pagination";
import { parse, profileSchema } from "@/utils/validation";
import { assertOwnImage, releaseImage } from "./upload.service";
import { visibleTo } from "./visibility";

type UserRow = Pick<UserDoc, "username" | "fullName" | "profileImage" | "isPrivate"> & {
  _id: import("mongoose").Types.ObjectId;
};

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
  return { ...toSummary(user), email: user.email, bio: user.bio ?? "", isPrivate: Boolean(user.isPrivate) };
}

export async function updateProfile(userId: string, input: unknown): Promise<Me> {
  const data = parse(profileSchema, input);
  await assertOwnImage(userId, data.profileImage);
  const before = await User.findByIdAndUpdate(userId, { $set: data }).lean();
  if (!before) throw notFound("User");
  // Going public lifts the need for approval, so waiting requests are let in.
  if (data.isPrivate === false) {
    await Follow.updateMany({ followingId: userId, status: "pending" }, { $set: { status: "accepted" } });
  }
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
  const followStatus = await getFollowStatus(viewerId, id);
  const isFollowing = followStatus === "following";
  const isPrivate = Boolean(user.isPrivate);
  const [followersCount, followingCount, wishesCount] = await Promise.all([
    Follow.countDocuments({ followingId: id, ...ACCEPTED }),
    Follow.countDocuments({ followerId: id, ...ACCEPTED }),
    // Counts only what this viewer may see, so the number cannot reveal hidden wishes.
    Wish.countDocuments({ userId: id, ...visibleTo(viewerId, id, isFollowing, isPrivate) }),
  ]);
  return {
    ...toSummary(user),
    bio: user.bio ?? "",
    isSelf: viewerId === id,
    isPrivate,
    followStatus,
    isFollowing,
    followersCount,
    followingCount,
    wishesCount,
  };
}

const toStatus = (follow: { status?: string | null }): FollowStatus =>
  follow.status === "pending" ? "requested" : "following";

export async function getFollowStatus(viewerId: string | null, targetId: string): Promise<FollowStatus> {
  if (!viewerId) return "none";
  const row = await Follow.findOne({ followerId: viewerId, followingId: targetId }).lean();
  return row ? toStatus(row) : "none";
}

async function requireTarget(id: string) {
  await connectDb();
  const user = isValidObjectId(id) ? await User.findById(id).lean() : null;
  if (!user) throw notFound("User");
  return user;
}

/** Follows a public account at once; a private one gets a request to approve. */
export async function follow(followerId: string, targetId: string) {
  if (followerId === targetId.toLowerCase()) throw new AppError(400, "You cannot follow yourself");
  const target = await requireTarget(targetId);
  try {
    // Upsert makes repeat follows a no-op; the unique index covers concurrent ones.
    await Follow.updateOne(
      { followerId, followingId: targetId },
      { $setOnInsert: { followerId, followingId: targetId, status: target.isPrivate ? "pending" : "accepted" } },
      { upsert: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
  }
  const status = await getFollowStatus(followerId, targetId);
  return { following: status === "following", status };
}

/** Also withdraws a request that has not been answered. */
export async function unfollow(followerId: string, targetId: string) {
  await requireTarget(targetId);
  await Follow.deleteOne({ followerId, followingId: targetId });
  return { following: false, status: "none" as const };
}

export async function listFollowRequests(userId: string): Promise<UserListItem[]> {
  await connectDb();
  const rows = await Follow.find({ followingId: userId, status: "pending" }).sort({ _id: -1 }).limit(100).lean();
  const users = await User.find({ _id: { $in: rows.map((r) => r.followerId) } }).lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));
  return decorate(rows.map((r) => byId.get(String(r.followerId))).filter((u) => u !== undefined), userId);
}

export async function answerFollowRequest(userId: string, followerId: string, approve: boolean) {
  await connectDb();
  const filter = { followerId, followingId: userId, status: "pending" as const };
  const done =
    isValidObjectId(followerId) &&
    (approve
      ? (await Follow.updateOne(filter, { $set: { status: "accepted" } })).matchedCount
      : (await Follow.deleteOne(filter)).deletedCount);
  if (!done) throw notFound("Follow request");
  return { ok: true };
}

export async function decorate(users: UserRow[], viewerId: string | null): Promise<UserListItem[]> {
  const followed = viewerId
    ? await Follow.find({ followerId: viewerId, followingId: { $in: users.map((u) => u._id) } }).lean()
    : [];
  const statuses = new Map(followed.map((f) => [String(f.followingId), toStatus(f)]));
  return users.map((u) => {
    const followStatus = statuses.get(String(u._id)) ?? "none";
    return {
      ...toSummary(u),
      isPrivate: Boolean(u.isPrivate),
      followStatus,
      isFollowing: followStatus === "following",
      isSelf: String(u._id) === viewerId,
    };
  });
}

export async function listConnections(
  userId: string,
  direction: "followers" | "following",
  viewerId: string | null,
  cursor?: string | null,
): Promise<Page<UserListItem>> {
  const target = await requireTarget(userId);
  if (target.isPrivate && viewerId !== userId && (await getFollowStatus(viewerId, userId)) !== "following") {
    throw new AppError(403, "This account is private");
  }
  if (cursor && !isValidObjectId(cursor)) throw new AppError(400, "Invalid cursor");
  const [match, other] =
    direction === "followers" ? (["followingId", "followerId"] as const) : (["followerId", "followingId"] as const);
  const rows = await Follow.find({ [match]: userId, ...ACCEPTED, ...(cursor ? { _id: { $lt: cursor } } : {}) })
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
