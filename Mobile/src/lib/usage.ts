import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { Alert, AppState } from "react-native";

// Time spent in the app, kept on this phone only: { "2026-01-31": seconds }, last 7 days.
const USAGE = "mg_usage";
const LIMIT = "mg_daily_limit";

export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export async function readUsage(): Promise<Record<string, number>> {
  return JSON.parse((await SecureStore.getItemAsync(USAGE)) ?? "{}");
}
export const readLimit = async () => Number((await SecureStore.getItemAsync(LIMIT)) ?? 0);
export const saveLimit = (minutes: number) => SecureStore.setItemAsync(LIMIT, String(minutes));

let since: number | null = null;
let remindedOn = "";

/** Adds the time since the last call, and reminds once a day when the limit is passed. */
export async function recordUsage(active: boolean) {
  const now = Date.now();
  const seconds = since ? Math.round((now - since) / 1000) : 0;
  since = active ? now : null;
  const usage = await readUsage();
  const today = dayKey();
  usage[today] = (usage[today] ?? 0) + seconds;
  const recent = Object.fromEntries(Object.entries(usage).sort().slice(-7));
  await SecureStore.setItemAsync(USAGE, JSON.stringify(recent));
  const limit = await readLimit();
  if (active && limit && usage[today] >= limit * 60 && remindedOn !== today) {
    remindedOn = today;
    Alert.alert("Time for a break?", `You have spent ${limit} minutes on MyGenie today.`);
  }
}

export function useUsageTracking() {
  useEffect(() => {
    const record = (active: boolean) => void recordUsage(active).catch(() => {});
    record(AppState.currentState === "active");
    const subscription = AppState.addEventListener("change", (state) => record(state === "active"));
    const timer = setInterval(() => AppState.currentState === "active" && record(true), 30_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
      record(false);
    };
  }, []);
}
