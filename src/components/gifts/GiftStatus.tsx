"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ContributionDTO } from "@/types";
import { api } from "@/utils/client";

export function giftTitle({ isOwner, person, wish }: ContributionDTO) {
  const what = wish ? `“${wish.title}”` : "a deleted wish";
  return isOwner ? `${person.username} wants to chip in on ${what}` : `You offered to chip in on ${person.username}’s ${what}`;
}

/** Accept or decline for the wish owner, withdraw for the contributor, otherwise the outcome. */
export function GiftStatus({ gift, onChange }: { gift: ContributionDTO; onChange?: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run(method: "PATCH" | "DELETE", body?: unknown) {
    setBusy(true);
    try {
      await api(`/api/contributions/${gift.id}`, method, body);
      if (method === "DELETE") router.replace("/notifications");
      else onChange?.();
      router.refresh();
    } catch (e) {
      window.alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (gift.status !== "pending") {
    return <p className="text-sm font-semibold text-slate-500">{gift.status === "accepted" ? "Accepted" : "Declined"}</p>;
  }
  return gift.isOwner ? (
    <div className="flex gap-2">
      <button className="btn-primary" disabled={busy} onClick={() => run("PATCH", { status: "accepted" })}>Accept</button>
      <button className="btn-secondary" disabled={busy} onClick={() => run("PATCH", { status: "declined" })}>Decline</button>
    </div>
  ) : (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-500">Waiting for an answer</span>
      <button className="btn-secondary" disabled={busy} onClick={() => run("DELETE")}>Withdraw</button>
    </div>
  );
}
