import { Image, type ImageProps } from "expo-image";
import { API_URL, authHeaders } from "@/lib/api";

/** Shows an image reference from the API: an uploaded file (`/api/images/…`) or an external URL. */
export function RemoteImage({ uri, ...props }: { uri: string } & Omit<ImageProps, "source">) {
  // Uploads are access-controlled, so they need the token and must not be cached.
  // The token is never sent to external hosts.
  const uploaded = uri.startsWith("/");
  return (
    <Image
      {...props}
      source={uploaded ? { uri: API_URL + uri, headers: authHeaders() } : { uri }}
      cachePolicy={uploaded ? "none" : "disk"}
    />
  );
}
