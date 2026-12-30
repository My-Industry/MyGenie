"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FollowStatus } from "@/types";
import { api } from "@/utils/client";

const LABELS: Record<FollowStatus, string> = { none: "Follow", requested: "Requested", following: "Unfollow" };

export function FollowButton({ userId, initial, signedIn }: { userId: string; initial: FollowStatus; signedIn: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!signedIn) return router.push("/login");
    setBusy(true);
    try {
      // A second press on "Requested" withdraws the request.
      const result = await api<{ status: FollowStatus }>(`/api/users/${userId}/follow`, status === "none" ? "POST" : "DELETE");
      setStatus(result.status);
      router.refresh();
    } catch (e) {
      window.alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button onClick={toggle} disabled={busy} className={status === "none" ? "btn-primary" : "btn-secondary"}>
      {LABELS[status]}
    </button>
  );
}
