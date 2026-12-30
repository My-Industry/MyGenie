"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/common/Avatar";
import type { UserListItem } from "@/types";
import { api } from "@/utils/client";

export function FollowRequest({ user }: { user: UserListItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function answer(method: "POST" | "DELETE") {
    setBusy(true);
    try {
      await api(`/api/follow-requests/${user.id}`, method);
    } catch (e) {
      window.alert((e as Error).message);
    }
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="card flex flex-wrap items-center gap-3 p-3">
      <Link href={`/profile/${user.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar user={user} />
        <span className="truncate font-semibold">{user.username}</span>
      </Link>
      <button className="btn-primary" disabled={busy} onClick={() => answer("POST")}>Approve</button>
      <button className="btn-secondary" disabled={busy} onClick={() => answer("DELETE")}>Decline</button>
    </div>
  );
}
