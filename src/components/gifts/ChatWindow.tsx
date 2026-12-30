"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Avatar } from "@/components/common/Avatar";
import type { ContributionDTO, MessageDTO } from "@/types";
import { formatDate, formatTime } from "@/utils/format";

/** A full-height conversation: who and what at the top, messages scrolling, the composer fixed below. */
export function ChatWindow({ gift, messages, send }: {
  gift: ContributionDTO;
  messages: MessageDTO[];
  send: (text: string) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const last = messages.at(-1)?.id;

  // Follow new messages, but leave the scroll alone when a poll brings nothing new.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [last]);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      await send(text);
      setText("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Enter sends and Shift+Enter starts a new line.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    void submit();
  }

  return (
    <div className="card flex h-[calc(100dvh-7rem-env(safe-area-inset-bottom))] flex-col overflow-hidden shadow-sm md:h-[calc(100dvh-4rem)]">
      <header className="flex items-center gap-3 bg-linear-to-r from-brand-700 to-brand-500 p-3 text-white">
        <Link href="/chats" aria-label="Back to chats" className="px-1 text-2xl leading-none">‹</Link>
        <Link href={`/profile/${gift.person.username}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar user={gift.person} />
          <span className="truncate font-semibold">{gift.person.username}</span>
        </Link>
        {gift.wish && (
          <Link href={`/wishes/${gift.wish.id}`} className="max-w-[45%] truncate rounded-full bg-white/20 px-3 py-1 text-sm font-medium hover:bg-white/30">
            🎁 {gift.wish.title}
          </Link>
        )}
      </header>

      <div ref={list} aria-live="polite" className="flex-1 space-y-1.5 overflow-y-auto bg-brand-50 p-3">
        {!messages.length && <p className="pt-10 text-center text-slate-500">👋 Say hello and plan the gift.</p>}
        {messages.map((m, i) => {
          const day = formatDate(m.createdAt);
          return (
            <div key={m.id} className="space-y-1.5">
              {(i === 0 || formatDate(messages[i - 1].createdAt) !== day) && (
                <p className="py-2 text-center">
                  <span className="chip bg-white text-slate-500 shadow-sm">{day}</span>
                </p>
              )}
              <div className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 shadow-sm ${m.mine ? "rounded-br-sm bg-linear-to-br from-brand-600 to-brand-500 text-white" : "rounded-bl-sm bg-white"}`}>
                  <p className="break-words whitespace-pre-wrap">{m.text}</p>
                  <p className={`text-right text-[10px] ${m.mine ? "text-white/70" : "text-slate-400"}`}>{formatTime(m.createdAt)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} className="border-t border-slate-200 bg-white p-2">
        {error && <p role="alert" className="px-2 pb-1 text-sm text-red-700">{error}</p>}
        <div className="flex items-end gap-2">
          <textarea
            className="max-h-28 min-h-11 flex-1 resize-none field-sizing-content rounded-3xl bg-slate-100 px-4 py-2.5 focus:outline-2 focus:outline-brand-500/40"
            rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown}
            maxLength={1000} placeholder="Message" aria-label="Message"
          />
          <button aria-label="Send" disabled={busy || !text.trim()} className="btn h-11 w-11 shrink-0 rounded-full bg-brand-600 p-0 text-white hover:bg-brand-700">
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z" /></svg>
          </button>
        </div>
      </form>
    </div>
  );
}
