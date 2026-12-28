import { Empty } from "@/components/common/Empty";
import { Tabs } from "@/components/common/Tabs";
import { UserList } from "@/components/profile/UserList";
import { requireViewer } from "@/lib/session";
import { listConnections } from "@/services/user.service";

export default async function FollowingPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await requireViewer("/following");
  const tab = (await searchParams).tab === "followers" ? "followers" : "following";
  const users = await listConnections(viewer.id, tab, viewer.id);
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Your connections</h1>
      <Tabs active={tab} tabs={[
        { key: "following", label: "Following", href: "/following" },
        { key: "followers", label: "Followers", href: "/following?tab=followers" },
      ]} />
      {users.items.length ? (
        <UserList initial={users} endpoint={`/api/users/${viewer.id}/${tab}`} />
      ) : tab === "following" ? (
        <Empty title="You aren't following anyone yet." href="/explore?tab=people" action="Find people" />
      ) : (
        <Empty title="No followers yet." />
      )}
    </>
  );
}
