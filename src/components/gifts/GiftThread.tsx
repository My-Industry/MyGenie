"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Avatar } from "@/components/common/Avatar";
import type { ContributionDTO, MessageDTO } from "@/types";
import { api } from "@/utils/client";
import { ChatWindow } from "./ChatWindow";
import { GiftStatus, giftTitle } from "./GiftStatus";

type Thread = { contribution: ContributionDTO; messages: MessageDTO[] };

/** One chip-in: its status and, once accepted, the chat. New messages are fetched every few seconds. */
export function GiftThread({ initial }: { initial: Thread }) {
  const [{ contribution: gift, messages }, setThread] = useState(initial);
  const url = `/api/contributions/${initial.contribution.id}`;

  const reload = useCallback(async () => {
    // A failed poll keeps what is on screen; the next one tries again.
    await api<Thread>(url).then(setThread, () => {});
  }, [url]);

  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === "visible" && void reload(), 5000);
    return () => clearInterval(timer);
  }, [reload]);

  if (gift.status === "accepted") {
    return (
      <ChatWindow
        gift={gift}
        messages={messages}
        send={async (text) => setThread(await api<Thread>(`${url}/messages`, "POST", { text }))}
      />
    );
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Gift</h1>
      <div className="card space-y-3 p-4">
        <Link href={`/profile/${gift.person.username}`} className="flex items-center gap-3">
          <Avatar user={gift.person} />
          <span className="min-w-0 break-words">{giftTitle(gift)}</span>
        </Link>
        {gift.wish && <Link href={`/wishes/${gift.wish.id}`} className="block text-sm font-semibold text-brand-700">View wish</Link>}
        <GiftStatus gift={gift} onChange={reload} />
      </div>
    </>
  );
}
