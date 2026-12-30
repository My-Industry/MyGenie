import { Empty } from "@/components/common/Empty";
import { GiftCard } from "@/components/gifts/GiftCard";
import { FollowRequest } from "@/components/profile/FollowRequest";
import { UserList } from "@/components/profile/UserList";
import { requireViewer } from "@/lib/session";
import { listContributions } from "@/services/contribution.service";
import { listConnections, listFollowRequests } from "@/services/user.service";

export default async function NotificationsPage() {
  const viewer = await requireViewer("/notifications");
  const [requests, gifts, followers] = await Promise.all([
    listFollowRequests(viewer.id),
    listContributions(viewer.id),
    listConnections(viewer.id, "followers", viewer.id),
  ]);
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Notifications</h1>
      {requests.length > 0 && (
        <section className="mb-6 space-y-3">
          <h2 className="label">Follow requests</h2>
          {requests.map((u) => <FollowRequest key={u.id} user={u} />)}
        </section>
      )}
      {gifts.length > 0 && (
        <section className="mb-6 space-y-3">
          <h2 className="label">Gifts</h2>
          {gifts.map((g) => <GiftCard key={g.id} gift={g} />)}
        </section>
      )}
      {followers.items.length > 0 && (
        <section className="space-y-3">
          <h2 className="label">People who started following you</h2>
          <UserList initial={followers} endpoint={`/api/users/${viewer.id}/followers`} />
        </section>
      )}
      {!requests.length && !gifts.length && !followers.items.length && <Empty title="Nothing new yet." />}
    </>
  );
}
