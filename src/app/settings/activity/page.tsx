import { Empty } from "@/components/common/Empty";
import { WishList } from "@/components/feed/WishList";
import { requireViewer } from "@/lib/session";
import { getProfile } from "@/services/user.service";
import { listUserWishes } from "@/services/wish.service";

export default async function ActivityPage() {
  const viewer = await requireViewer("/settings/activity");
  const profile = await getProfile(viewer.username, viewer.id);
  const wishes = await listUserWishes(viewer.id, viewer.id);
  const counts = [["Wishes", profile.wishesCount], ["Followers", profile.followersCount], ["Following", profile.followingCount]];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Your activity</h1>
      <dl className="card mb-4 flex justify-around p-4 text-center">
        {counts.map(([label, count]) => (
          <div key={label}>
            <dd className="text-2xl font-bold">{count}</dd>
            <dt className="text-slate-500">{label}</dt>
          </div>
        ))}
      </dl>
      <h2 className="label">Wishes you have shared</h2>
      {wishes.items.length
        ? <WishList initial={wishes} endpoint={`/api/users/${viewer.username}/wishes`} />
        : <Empty title="You haven't shared a wish yet." href="/create-wish" action="Create your first wish" />}
    </>
  );
}
