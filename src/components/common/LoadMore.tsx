"use client";
import { useState, type ReactNode } from "react";
import type { Page } from "@/types";
import { api } from "@/utils/client";

/** Renders a server-provided first page, then fetches later pages by cursor. */
export function LoadMore<T extends { id: string }>({ initial, endpoint, render }: {
  initial: Page<T>;
  endpoint: string;
  render: (item: T) => ReactNode;
}) {
  const [extra, setExtra] = useState<T[]>([]);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function more() {
    setBusy(true);
    setError("");
    try {
      const url = `${endpoint}${endpoint.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(cursor!)}`;
      const page = await api<Page<T>>(url);
      setExtra((items) => [...items, ...page.items]);
      setCursor(page.nextCursor);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {[...initial.items, ...extra].map((item) => <div key={item.id}>{render(item)}</div>)}
      {error && <p role="alert" className="text-center text-sm text-red-700">{error}</p>}
      {cursor && (
        <button className="btn-secondary w-full" onClick={more} disabled={busy}>{busy ? "Loading…" : "Load more"}</button>
      )}
    </div>
  );
}
