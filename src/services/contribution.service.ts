import { isValidObjectId } from "mongoose";
import { Contribution, type ContributionDoc } from "@/models/Contribution";
import { Follow } from "@/models/Follow";
import { Message } from "@/models/Message";
import { User } from "@/models/User";
import { Wish } from "@/models/Wish";
import { connectDb } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rateLimit";
import type { ContributionDTO, MessageDTO } from "@/types";
import { AppError, notFound } from "@/utils/errors";
import { answerSchema, messageSchema, parse } from "@/utils/validation";
import { toSummary } from "./user.service";
import { getWish } from "./wish.service";

type Row = ContributionDoc & { _id: import("mongoose").Types.ObjectId; updatedAt: Date };

async function toDTOs(rows: Row[], viewerId: string): Promise<ContributionDTO[]> {
  const otherId = (c: Row) => String(String(c.ownerId) === viewerId ? c.contributorId : c.ownerId);
  const [users, wishes] = await Promise.all([
    User.find({ _id: { $in: rows.map(otherId) } }).lean(),
    Wish.find({ _id: { $in: rows.map((c) => c.wishId) } }, { title: 1 }).lean(),
  ]);
  const people = new Map(users.map((u) => [String(u._id), toSummary(u)]));
  const titles = new Map(wishes.map((w) => [String(w._id), w.title]));
  return rows.flatMap((c) => {
    const person = people.get(otherId(c));
    if (!person) return [];
    const title = titles.get(String(c.wishId));
    return [{
      id: String(c._id),
      status: c.status,
      wish: title === undefined ? null : { id: String(c.wishId), title },
      person,
      isOwner: String(c.ownerId) === viewerId,
      unread: String(c.unreadFor) === viewerId,
      updatedAt: c.updatedAt.toISOString(),
    }];
  });
}

/** Offers to chip in on a wish the viewer can see. Asking twice changes nothing. */
export async function chipIn(wishId: string, userId: string) {
  const wish = await getWish(wishId, userId);
  if (wish.isOwner) throw new AppError(400, "You cannot chip in on your own wish");
  if (!wish.contribution) {
    await rateLimit(`chip-in:${userId}`, 30, 3600);
    try {
      await Contribution.create({ wishId, ownerId: wish.owner.id, contributorId: userId, unreadFor: wish.owner.id });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
    }
  }
  return { contribution: (await getWish(wishId, userId)).contribution! };
}

/** Chip-ins made to or by the viewer, most recently active first. */
export async function listContributions(userId: string): Promise<ContributionDTO[]> {
  await connectDb();
  const rows = (await Contribution.find({ $or: [{ ownerId: userId }, { contributorId: userId }] })
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean()) as unknown as Row[];
  const latest: { _id: unknown; text: string }[] = await Message.aggregate([
    { $match: { contributionId: { $in: rows.map((c) => c._id) } } },
    { $sort: { contributionId: 1, _id: -1 } },
    { $group: { _id: "$contributionId", text: { $first: "$text" } } },
  ]);
  const texts = new Map(latest.map((m) => [String(m._id), m.text]));
  return (await toDTOs(rows, userId)).map((c) => ({ ...c, lastMessage: texts.get(c.id) }));
}

/** Only the two people involved can tell that a chip-in exists. */
async function ownContribution(id: string, userId: string) {
  await connectDb();
  const row = isValidObjectId(id)
    ? await Contribution.findOne({ _id: id, $or: [{ ownerId: userId }, { contributorId: userId }] })
    : null;
  if (!row) throw notFound("Gift");
  return row;
}

/** One chip-in with its conversation. Opening it marks it as read. */
export async function getContribution(id: string, userId: string) {
  const row = await ownContribution(id, userId);
  // Without timestamps, so that reading does not move it up the list.
  await Contribution.updateOne({ _id: id, unreadFor: userId }, { $set: { unreadFor: null } }, { timestamps: false });
  const [contribution] = await toDTOs([row.toObject() as unknown as Row], userId);
  if (!contribution) throw notFound("Gift");
  const rows = await Message.find({ contributionId: id }).sort({ _id: -1 }).limit(200).lean();
  const messages: MessageDTO[] = rows.reverse().map((m) => ({
    id: String(m._id),
    text: m.text,
    mine: String(m.senderId) === userId,
    createdAt: m.createdAt.toISOString(),
  }));
  return { contribution: { ...contribution, unread: false }, messages };
}

/** The wish owner accepts or declines a pending chip-in. */
export async function answerContribution(id: string, userId: string, input: unknown) {
  const { status } = parse(answerSchema, input);
  const row = await ownContribution(id, userId);
  if (String(row.ownerId) !== userId) throw new AppError(403, "Only the wish owner can answer");
  const done = await Contribution.updateOne(
    { _id: id, status: "pending" },
    { $set: { status, unreadFor: row.contributorId } },
  );
  if (!done.matchedCount) throw new AppError(409, "This request has already been answered");
  return getContribution(id, userId);
}

/** The contributor takes back an unanswered chip-in. A declined one stays, so it cannot be re-sent. */
export async function withdrawContribution(id: string, userId: string) {
  const row = await ownContribution(id, userId);
  const done = await Contribution.deleteOne({ _id: row._id, contributorId: userId, status: "pending" });
  if (!done.deletedCount) throw new AppError(409, "This request can no longer be withdrawn");
  return { ok: true };
}

export async function sendMessage(id: string, userId: string, input: unknown) {
  const { text } = parse(messageSchema, input);
  const row = await ownContribution(id, userId);
  if (row.status !== "accepted") throw new AppError(403, "You can chat once the gift is accepted");
  await rateLimit(`message:${userId}`, 60, 60);
  await Message.create({ contributionId: id, senderId: userId, text });
  const other = String(row.ownerId) === userId ? row.contributorId : row.ownerId;
  await Contribution.updateOne({ _id: id }, { $set: { unreadFor: other } });
  return getContribution(id, userId);
}

/** What is waiting on the viewer, for the badges. `chats` is the part of `count` found under Chat. */
export async function countNotifications(userId: string) {
  await connectDb();
  const [requests, gifts, chats] = await Promise.all([
    Follow.countDocuments({ followingId: userId, status: "pending" }),
    Contribution.countDocuments({ unreadFor: userId }),
    Contribution.countDocuments({ unreadFor: userId, status: "accepted" }),
  ]);
  return { count: requests + gifts, chats };
}
