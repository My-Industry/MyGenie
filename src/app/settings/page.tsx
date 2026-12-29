import Link from "next/link";
import { LogoutButton } from "@/components/common/LogoutButton";
import { requireViewer } from "@/lib/session";
import { APK_URL } from "@/utils/app";

// Items without a destination are not built yet and say so.
const SECTIONS: { title: string; items: { title: string; href?: string }[] }[] = [
  {
    title: "Your account",
    items: [
      { title: "Edit profile and password", href: "/profile/edit" },
      { title: "Your activity", href: "/settings/activity" },
      { title: "Time management", href: "/settings/time" },
    ],
  },
  {
    title: "Who can see your content",
    items: [
      { title: "Profile privacy" },
      { title: "Close friends" },
      { title: "Blocked users" },
      { title: "Activity in friends' feed" },
    ],
  },
];

export default async function SettingsPage() {
  await requireViewer("/settings");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Settings</h1>
      {SECTIONS.map((section) => (
        <section key={section.title} className="mb-4">
          <h2 className="label">{section.title}</h2>
          <ul className="card divide-y divide-slate-200 overflow-hidden">
            {section.items.map((item) => (
              <li key={item.title}>
                {item.href ? (
                  <Link href={item.href} className="flex justify-between gap-3 px-4 py-3 hover:bg-slate-50">
                    {item.title}
                    <span aria-hidden className="text-slate-400">›</span>
                  </Link>
                ) : (
                  <span className="flex justify-between gap-3 px-4 py-3 text-slate-400">
                    {item.title}
                    <span className="text-xs">Coming soon</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="card mb-4 p-4 text-center">
        <a href={APK_URL} className="btn-primary w-full">Download mobile app</a>
        <p className="mt-2 text-sm text-slate-500">For Android phones</p>
      </section>
      <div className="flex justify-center"><LogoutButton /></div>
    </>
  );
}
