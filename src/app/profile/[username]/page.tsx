import { notFound } from "next/navigation";
import { ProfileView } from "@/components/profile/ProfileView";
import { getViewer } from "@/lib/session";
import { getProfile } from "@/services/user.service";
import { listUserWishes } from "@/services/wish.service";
import { orNull } from "@/utils/errors";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const viewer = await getViewer();
  const profile = await orNull(getProfile((await params).username, viewer?.id ?? null));
  if (!profile) notFound();
  const wishes = await listUserWishes(profile.id, viewer?.id ?? null);
  return <ProfileView profile={profile} wishes={wishes} signedIn={viewer !== null} />;
}
