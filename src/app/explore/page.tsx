import Link from "next/link";
import { Empty } from "@/components/common/Empty";
import { Tabs } from "@/components/common/Tabs";
import { WishList } from "@/components/feed/WishList";
import { UserRow } from "@/components/profile/UserRow";
import { getViewer } from "@/lib/session";
import { getExplore } from "@/services/feed.service";
import { searchUsers } from "@/services/user.service";
import { CATEGORIES } from "@/types";

type Params = { tab?: string; category?: string; q?: string };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const tab = params.tab === "people" ? "people" : "wishes";
  const viewer = await getViewer();

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Explore</h1>
      <Tabs active={tab} tabs={[
        { key: "wishes", label: "Wishes", href: "/explore" },
        { key: "people", label: "People", href: "/explore?tab=people" },
      ]} />
      {tab === "people"
        ? <People q={typeof params.q === "string" ? params.q : ""} viewerId={viewer?.id ?? null} />
        : <Wishes category={CATEGORIES.find((c) => c === params.category)} viewerId={viewer?.id ?? null} />}
    </>
  );
}

async function People({ q, viewerId }: { q: string; viewerId: string | null }) {
  const users = await searchUsers(q, viewerId);
  return (
    <>
      <form action="/explore" className="mb-4 flex gap-2">
        <input type="hidden" name="tab" value="people" />
        <input className="input" type="search" name="q" defaultValue={q} placeholder="Search by username" aria-label="Search by username" autoCapitalize="none" />
        <button className="btn-primary">Search</button>
      </form>
      <div className="space-y-3">
        {users.map((u) => <UserRow key={u.id} user={u} signedIn={viewerId !== null} />)}
        {!users.length && <Empty title="No users found." />}
      </div>
    </>
  );
}

async function Wishes({ category, viewerId }: { category?: string; viewerId: string | null }) {
  const wishes = await getExplore(viewerId, category);
  const chip = (label: string, value?: string) => (
    <Link
      key={label}
      href={value ? `/explore?category=${value}` : "/explore"}
      aria-current={category === value ? "true" : undefined}
      className={`chip shrink-0 py-1.5 ${category === value ? "bg-brand-600 text-white" : "border border-slate-200 bg-white"}`}
    >
      {label}
    </Link>
  );
  return (
    <>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{chip("All")}{CATEGORIES.map((c) => chip(c, c))}</div>
      {wishes.items.length ? (
        <WishList initial={wishes} endpoint={category ? `/api/explore?category=${category}` : "/api/explore"} />
      ) : (
        <Empty title="No public wishes here yet." />
      )}
    </>
  );
}
