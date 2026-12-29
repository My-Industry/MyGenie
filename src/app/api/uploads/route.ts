import { NextResponse } from "next/server";
import { requireUserId, route } from "@/lib/api";
import { rateLimit } from "@/lib/rateLimit";
import { MAX_IMAGE_BYTES, saveImage } from "@/services/upload.service";
import { AppError } from "@/utils/errors";

export const POST = route(async (req) => {
  const userId = await requireUserId(req);
  await rateLimit(`upload:${userId}`, 60, 3600);
  // Refuse oversized bodies before buffering them (allowance for multipart framing).
  const length = Number(req.headers.get("content-length"));
  if (length > MAX_IMAGE_BYTES + 64 * 1024) throw new AppError(413, "Image must be 4 MB or smaller");
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) throw new AppError(400, "No file uploaded");
  const url = await saveImage(userId, Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url }, { status: 201 });
});
