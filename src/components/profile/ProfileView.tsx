import Link from "next/link";
import { Avatar } from "@/components/common/Avatar";
import { Empty } from "@/components/common/Empty";
import { WishList } from "@/components/feed/WishList";
import type { Page, Profile, WishDTO } from "@/types";
import { FollowButton } from "./FollowButton";

export function ProfileView({ profile, wishes, signedIn }: { profile: Profile; wishes: Page<WishDTO>; signedIn: boolean }) {
  const base = `/profile/${profile.username}/connections`;
  const locked = profile.isPrivate && !profile.isSelf && !profile.isFollowing;
  return (
    <>
      <section className="card mb-4 p-5">
        <div className="flex items-center gap-4">
          {profile.isSelf ? (
            <Link href="/profile/edit" className="flex shrink-0 flex-col items-center gap-1">
              <Avatar user={profile} size={72} />
              <span className="text-xs font-semibold text-brand-700">{profile.profileImage ? "Change photo" : "Add photo"}</span>
            </Link>
          ) : (
            <Avatar user={profile} size={72} />
          )}
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{profile.fullName || profile.username}</h1>
            <p className="truncate text-slate-500">@{profile.username}</p>
          </div>
        </div>
        {profile.bio && <p className="mt-3 break-words whitespace-pre-line">{profile.bio}</p>}
        <dl className="mt-4 flex gap-6 text-sm">
          <div><dt className="sr-only">Wishes</dt><dd><b>{profile.wishesCount}</b> wishes</dd></div>
          <Link href={`${base}?tab=followers`} className="hover:underline"><b>{profile.followersCount}</b> followers</Link>
          <Link href={`${base}?tab=following`} className="hover:underline"><b>{profile.followingCount}</b> following</Link>
        </dl>
        <div className="mt-4 flex gap-2">
          {profile.isSelf ? (
            <>
              <Link href="/profile/edit" className="btn-secondary">Edit profile</Link>
              <Link href="/settings" className="btn-secondary md:hidden">Settings</Link>
            </>
          ) : (
            <FollowButton userId={profile.id} initial={profile.followStatus} signedIn={signedIn} />
          )}
        </div>
      </section>
      {locked ? (
        <Empty title="This account is private. Follow to see their wishes." />
      ) : wishes.items.length ? (
        // Re-mount after a follow change so newly visible wishes replace the old list.
        <WishList key={String(profile.isFollowing)} initial={wishes} endpoint={`/api/users/${profile.username}/wishes`} />
      ) : profile.isSelf ? (
        <Empty title="You haven't shared a wish yet." href="/create-wish" action="Create your first wish" />
      ) : (
        <Empty title="No wishes you can see yet." />
      )}
    </>
  );
}
