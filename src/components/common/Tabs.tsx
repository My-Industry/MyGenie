import Link from "next/link";

export function Tabs({ tabs, active }: { tabs: { key: string; label: string; href: string }[]; active: string }) {
  return (
    <nav className="mb-4 flex gap-1 rounded-xl bg-slate-200/70 p-1">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? "page" : undefined}
          className={`flex-1 rounded-lg px-3 py-1.5 text-center text-sm font-semibold ${t.key === active ? "bg-white shadow-sm" : "text-slate-600"}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
