import { route, viewerId } from "@/lib/api";
import { readImage } from "@/services/upload.service";

export const GET = route<{ name: string }>(async (req, { name }) => {
  const { data, mime } = await readImage(name, await viewerId(req));
  return new Response(new Uint8Array(data), {
    // no-store: access can be revoked (unfollow, visibility change) at any time.
    headers: { "Content-Type": mime, "Cache-Control": "private, no-store" },
  });
});
