import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Page } from "@/types";
import { api, ApiError } from "./api";

// Bumped after anything changes on the server, so every mounted screen reloads.
let version = 0;
const listeners = new Set<() => void>();
export function invalidate() {
  version++;
  listeners.forEach((l) => l());
}
const useVersion = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
  );

/** GET `path`, reloading on pull-to-refresh and after invalidate(). */
export function useResource<T>(path: string) {
  const current = useVersion();
  const [result, setResult] = useState<{ path: string; data?: T; error?: ApiError }>({ path });
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latest.current;
    try {
      const data = await api<T>(path);
      if (request === latest.current) setResult({ path, data });
    } catch (e) {
      const error = e as ApiError;
      if (request !== latest.current) return;
      // Keep what is on screen through a network blip, but not through a 404 (access revoked).
      setResult((old) => ({ path, error, data: error.status === 404 || old.path !== path ? undefined : old.data }));
    }
  }, [path]);

  useEffect(() => {
    void load();
  }, [load, current]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const stale = result.path !== path;
  return { data: stale ? undefined : result.data, error: stale ? undefined : result.error, refresh, refreshing, reload: load };
}

/** Runs `task` every `ms` while this screen is in front, and once on returning to it. */
export function usePoll(task: () => unknown, ms: number) {
  const latest = useRef(task);
  latest.current = task;
  useFocusEffect(
    useCallback(() => {
      void latest.current();
      const timer = setInterval(() => void latest.current(), ms);
      return () => clearInterval(timer);
    }, [ms]),
  );
}

/** A cursor-paginated list built on useResource. */
export function usePaged<T extends { id: string }>(path: string) {
  const first = useResource<Page<T>>(path);
  const [more, setMore] = useState<{ base: Page<T>; items: T[]; cursor: string | null } | null>(null);
  const [moreError, setMoreError] = useState("");
  const busy = useRef(false);

  // Later pages belong to one particular first page; a reload discards them.
  const extra = more && more.base === first.data ? more : null;
  const cursor = extra ? extra.cursor : (first.data?.nextCursor ?? null);

  async function loadMore() {
    const base = first.data;
    if (!base || !cursor || busy.current) return;
    busy.current = true;
    setMoreError("");
    try {
      const url = `${path}${path.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(cursor)}`;
      const page = await api<Page<T>>(url);
      setMore({ base, items: [...(extra?.items ?? []), ...page.items], cursor: page.nextCursor });
    } catch (e) {
      setMoreError((e as Error).message);
    } finally {
      busy.current = false;
    }
  }

  return {
    items: first.data ? [...first.data.items, ...(extra?.items ?? [])] : undefined,
    error: first.error?.message ?? moreError,
    refresh: first.refresh,
    refreshing: first.refreshing,
    loadMore,
  };
}
