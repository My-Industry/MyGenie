import { isValidObjectId, Types } from "mongoose";
import { AppError } from "./errors";

export const PAGE_SIZE = 12;

export const encodeCursor = (createdAt: Date, id: Types.ObjectId) =>
  Buffer.from(`${createdAt.getTime()}_${id.toString()}`).toString("base64url");

/** Filter for the items that come after `cursor` in (createdAt desc, _id desc) order. */
export function afterCursor(cursor: string | null | undefined): Record<string, unknown> {
  if (!cursor) return {};
  const [time, id] = Buffer.from(cursor, "base64url").toString().split("_");
  const date = new Date(Number(time));
  if (!id || !isValidObjectId(id) || Number.isNaN(date.getTime())) throw new AppError(400, "Invalid cursor");
  return { $or: [{ createdAt: { $lt: date } }, { createdAt: date, _id: { $lt: new Types.ObjectId(id) } }] };
}
