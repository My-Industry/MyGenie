import { Empty } from "@/components/common/Empty";
import { UserList } from "@/components/profile/UserList";
import { requireViewer } from "@/lib/session";
import { listConnections } from "@/services/user.service";

export default async function NotificationsPage() {
  const viewer = await requireViewer("/notifications");
  const users = await listConnections(viewer.id, "followers", viewer.id);
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Notifications</h1>
      <p className="mb-4 text-slate-600">People who started following you.</p>
      {users.items.length
        ? <UserList initial={users} endpoint={`/api/users/${viewer.id}/followers`} />
        : <Empty title="Nothing new yet." />}
    </>
  );
}
