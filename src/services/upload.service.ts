import { randomBytes } from "node:crypto";
import { ACCEPTED, Follow } from "@/models/Follow";
import { Upload } from "@/models/Upload";
import { User } from "@/models/User";
import { Wish } from "@/models/Wish";
import { getFile, putFile, removeFile } from "@/lib/storage";
import { AppError, notFound } from "@/utils/errors";
import { LOCAL_IMAGE } from "@/utils/validation";
import { visibleTo } from "./visibility";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // Vercel rejects request bodies over 4.5 MB

/** The type is decided by the file's bytes, never by the client-supplied name or MIME type. */
function sniff(data: Buffer): { ext: string; mime: string } | null {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { ext: "jpg", mime: "image/jpeg" };
  if (data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return { ext: "png", mime: "image/png" };
  if (["GIF87a", "GIF89a"].includes(data.toString("latin1", 0, 6))) return { ext: "gif", mime: "image/gif" };
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP")
    return { ext: "webp", mime: "image/webp" };
  return null;
}

export async function saveImage(ownerId: string, data: Buffer): Promise<string> {
  if (data.length > MAX_IMAGE_BYTES) throw new AppError(413, "Image must be 4 MB or smaller");
  const type = sniff(data);
  if (!type) throw new AppError(415, "Only JPEG, PNG, WebP and GIF images are supported");
  const name = `${randomBytes(16).toString("hex")}.${type.ext}`;
  await putFile(name, data);
  await Upload.create({ name, ownerId, mime: type.mime, size: data.length });
  return `/api/images/${name}`;
}

/**
 * A user may only attach images they uploaded. Without this, referencing someone else's
 * private image from a public wish would make it public.
 */
export async function assertOwnImage(userId: string, image: string | null | undefined) {
  if (!image || !LOCAL_IMAGE.test(image)) return;
  const name = image.split("/").pop()!;
  if (!(await Upload.exists({ name, ownerId: userId }))) {
    throw new AppError(400, "Unknown image", { image: "Unknown image" });
  }
}

/** An image is as visible as the things that display it. */
export async function readImage(name: string, viewerId: string | null) {
  const upload = await Upload.findOne({ name }).lean();
  if (!upload || !(await canSeeImage(`/api/images/${name}`, upload.ownerId.toString(), viewerId))) {
    throw notFound("Image");
  }
  return { data: await getFile(name), mime: upload.mime };
}

async function canSeeImage(image: string, ownerId: string, viewerId: string | null) {
  if (viewerId === ownerId) return true;
  if (await User.exists({ _id: ownerId, profileImage: image })) return true;
  const isFollower = Boolean(
    viewerId && (await Follow.exists({ followerId: viewerId, followingId: ownerId, ...ACCEPTED })),
  );
  const isPrivate = Boolean(await User.exists({ _id: ownerId, isPrivate: true }));
  return Boolean(await Wish.exists({ userId: ownerId, image, ...visibleTo(viewerId, ownerId, isFollower, isPrivate) }));
}

/** Deletes an uploaded image once nothing refers to it any more. */
export async function releaseImage(image: string | null | undefined) {
  if (!image || !LOCAL_IMAGE.test(image)) return;
  if ((await Wish.exists({ image })) || (await User.exists({ profileImage: image }))) return;
  const name = image.split("/").pop()!;
  await Upload.deleteOne({ name });
  await removeFile(name);
}
