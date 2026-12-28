// Local development storage. To move to cloud storage, replace these three functions.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const dir = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || "storage/uploads");
const file = (name: string) => path.join(/* turbopackIgnore: true */ dir(), path.basename(name));

export async function putFile(name: string, data: Buffer) {
  await mkdir(dir(), { recursive: true });
  await writeFile(file(name), data);
}
export const getFile = (name: string) => readFile(file(name));
export const removeFile = (name: string) => rm(file(name), { force: true });
