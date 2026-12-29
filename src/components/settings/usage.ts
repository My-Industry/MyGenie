// Time spent on the site, kept in this browser only: { "2026-01-31": seconds }, last 7 days.
const USAGE = "mg_usage";
export const LIMIT = "mg_daily_limit";

export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const readUsage = (): Record<string, number> => JSON.parse(localStorage.getItem(USAGE) ?? "{}");

export function addUsage(seconds: number) {
  const usage = readUsage();
  const today = dayKey();
  usage[today] = (usage[today] ?? 0) + seconds;
  localStorage.setItem(USAGE, JSON.stringify(Object.fromEntries(Object.entries(usage).sort().slice(-7))));
  return usage[today];
}
