"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/common/Avatar";
import { Empty } from "@/components/common/Empty";
import type { ContributionDTO } from "@/types";
import { api } from "@/utils/client";
import { formatDate } from "@/utils/format";

/** Accepted gifts as conversations, refreshed every few seconds. */
export function ChatList({ initial }: { initial: ContributionDTO[] }) {
  const [items, setItems] = useState(initial);

  useEffect(() => {
    const load = () =>
      // A failed poll keeps what is on screen; the next one tries again.
      api<{ items: ContributionDTO[] }>("/api/contributions").then((r) => setItems(r.items), () => {});
    void load();
    const timer = setInterval(() => document.visibilityState === "visible" && void load(), 10_000);
    return () => clearInterval(timer);
  }, []);

  const chats = items.filter((c) => c.status === "accepted");
  if (!chats.length) return <Empty title="No chats yet. One opens when a chip-in is accepted." href="/explore" action="Find wishes" />;
  return (
    <ul className="card divide-y divide-slate-100 overflow-hidden">
      {chats.map((c) => (
        <li key={c.id}>
          <Link href={`/gifts/${c.id}`} className={`flex items-center gap-3 p-3 hover:bg-slate-50 ${c.unread ? "bg-brand-50" : ""}`}>
            <Avatar user={c.person} size={48} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate font-semibold">{c.person.username}</span>
                <span className="shrink-0 text-xs text-slate-500">{formatDate(c.updatedAt)}</span>
              </span>
              <span className="block truncate text-xs text-brand-700">🎁 {c.wish?.title ?? "Deleted wish"}</span>
              <span className={`block truncate text-sm ${c.unread ? "font-semibold text-slate-900" : "text-slate-500"}`}>
                {c.lastMessage ?? "Say hello and plan the gift."}
              </span>
            </span>
            {c.unread && <span aria-label="Unread" className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
