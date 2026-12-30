import { notFound } from "next/navigation";
import { Empty } from "@/components/common/Empty";
import { Tabs } from "@/components/common/Tabs";
import { UserList } from "@/components/profile/UserList";
import { requireViewer } from "@/lib/session";
import { getProfile, listConnections } from "@/services/user.service";
import { orNull } from "@/utils/errors";

export default async function ConnectionsPage({ params, searchParams }: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { username } = await params;
  const viewer = await requireViewer(`/profile/${username}/connections`);
  const tab = (await searchParams).tab === "following" ? "following" : "followers";
  const profile = await orNull(getProfile(username, viewer.id));
  if (!profile) notFound();
  if (profile.isPrivate && !profile.isSelf && !profile.isFollowing) {
    return <Empty title="This account is private." href={`/profile/${profile.username}`} action="Back to profile" />;
  }
  const users = await listConnections(profile.id, tab, viewer.id);
  const base = `/profile/${profile.username}/connections`;
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">@{profile.username}</h1>
      <Tabs active={tab} tabs={[
        { key: "followers", label: "Followers", href: `${base}?tab=followers` },
        { key: "following", label: "Following", href: `${base}?tab=following` },
      ]} />
      {users.items.length
        ? <UserList initial={users} endpoint={`/api/users/${profile.id}/${tab}`} />
        : <Empty title={tab === "followers" ? "No followers yet." : "Not following anyone yet."} />}
    </>
  );
}
