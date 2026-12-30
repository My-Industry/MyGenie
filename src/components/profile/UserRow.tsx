import Link from "next/link";
import { Avatar } from "@/components/common/Avatar";
import type { UserListItem } from "@/types";
import { FollowButton } from "./FollowButton";

export function UserRow({ user, signedIn }: { user: UserListItem; signedIn: boolean }) {
  return (
    <div className="card flex items-center gap-3 p-3">
      <Link href={`/profile/${user.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar user={user} />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{user.username}</span>
          <span className="block truncate text-sm text-slate-500">{user.fullName}</span>
        </span>
      </Link>
      {!user.isSelf && <FollowButton userId={user.id} initial={user.followStatus} signedIn={signedIn} />}
    </div>
  );
}
