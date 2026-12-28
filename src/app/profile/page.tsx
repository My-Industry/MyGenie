import { ProfileView } from "@/components/profile/ProfileView";
import { requireViewer } from "@/lib/session";
import { getProfile } from "@/services/user.service";
import { listUserWishes } from "@/services/wish.service";

export default async function MyProfilePage() {
  const viewer = await requireViewer("/profile");
  const profile = await getProfile(viewer.username, viewer.id);
  return <ProfileView profile={profile} wishes={await listUserWishes(profile.id, viewer.id)} signedIn />;
}
