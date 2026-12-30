"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/utils/client";

const ITEMS = [
  { href: "/home", label: "Home", icon: "M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5" },
  { href: "/explore", label: "Explore", icon: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5" },
  { href: "/create-wish", label: "Create", icon: "M12 5v14M5 12h14" },
  { href: "/chats", label: "Chat", icon: "M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" },
  { href: "/notifications", label: "Notifications", icon: "M6 9a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8M10 21h4" },
  { href: "/profile", label: "Profile", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.5 4-6 8-6s8 1.5 8 6" },
  // Sidebar only: the bottom bar is full, and the profile page links here on narrow screens.
  { href: "/settings", label: "Settings", icon: "M4 6h16M4 12h16M4 18h16", wideOnly: true },
];

/** Signed-out screens, which show no navigation. */
const BARE = ["/login", "/register", "/forgot-password", "/reset-password"];

/** Bottom bar on phones, sidebar from the md breakpoint. */
export function Nav() {
  const path = usePathname();
  const [badges, setBadges] = useState<Record<string, number>>({});

  // Signed-out visitors get a 401, which simply leaves the badge off.
  useEffect(() => {
    const load = () => api<{ count: number; chats: number }>("/api/notifications/count").then(
        (r) => setBadges({ "/chats": r.chats, "/notifications": r.count - r.chats }),
        () => setBadges({}),
      );
    void load();
    const timer = setInterval(() => document.visibilityState === "visible" && void load(), 30_000);
    return () => clearInterval(timer);
  }, [path]);

  if (BARE.includes(path)) return null;
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r">
      <Link href="/" className="hidden px-6 py-5 text-xl font-bold text-brand-700 md:block">MyGenie</Link>
      <ul className="flex justify-around md:flex-col md:gap-1 md:px-3">
        {ITEMS.map((item) => {
          const active =
            path === item.href ||
            (item.href === "/settings" && path.startsWith("/settings/")) ||
            (item.href === "/chats" && path.startsWith("/gifts/"));
          const count = badges[item.href] ?? 0;
          return (
            <li key={item.href} className={`flex-1 md:flex-none ${item.wideOnly ? "hidden md:block" : ""}`}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium md:flex-row md:gap-3 md:rounded-lg md:px-3 md:text-sm ${active ? "text-brand-700 md:bg-brand-50" : "text-slate-500 hover:text-slate-900"}`}
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>
                {item.label}
                {count > 0 && (
                  <span className="absolute top-1 right-1/2 -mr-5 rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white md:static md:mr-0 md:ml-auto">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
