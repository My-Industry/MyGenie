// Image bytes live in MongoDB, so they survive on hosts with no writable disk (such as Vercel).
// To move to cloud storage, replace these three functions.
import { StoredFile } from "@/models/StoredFile";
import { notFound } from "@/utils/errors";

export async function putFile(name: string, data: Buffer) {
  await StoredFile.create({ name, data });
}

export async function getFile(name: string): Promise<Buffer> {
  const file = await StoredFile.findOne({ name });
  if (!file) throw notFound("Image");
  return file.data;
}

export async function removeFile(name: string) {
  await StoredFile.deleteOne({ name });
}
