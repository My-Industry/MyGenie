"use client";
import Link from "next/link";
import { Avatar } from "@/components/common/Avatar";
import type { ContributionDTO } from "@/types";
import { GiftStatus, giftTitle } from "./GiftStatus";

export function GiftCard({ gift }: { gift: ContributionDTO }) {
  return (
    <div className={`card space-y-3 p-3 ${gift.unread ? "border-brand-500 bg-brand-50" : ""}`}>
      <Link href={`/gifts/${gift.id}`} className="flex items-center gap-3">
        <Avatar user={gift.person} />
        <span className="min-w-0 break-words">{giftTitle(gift)}</span>
        {gift.unread && <span className="chip ml-auto shrink-0 bg-brand-600 text-white">New</span>}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <GiftStatus gift={gift} />
        {gift.status === "accepted" && <Link href={`/gifts/${gift.id}`} className="btn-primary">Chat</Link>}
      </div>
    </div>
  );
}
