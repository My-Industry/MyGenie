// Session helpers for Server Components and pages.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getMe } from "@/services/user.service";
import { getSessionUserId, SESSION_COOKIE } from "./auth";

export const getViewer = cache(async () => {
  const id = await getSessionUserId((await cookies()).get(SESSION_COOKIE)?.value);
  return id ? getMe(id).catch(() => null) : null;
});

export async function requireViewer(returnTo: string) {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return viewer;
}
