import { ProfileView } from "@/components/ProfileView";
import { useViewer } from "@/lib/auth";

export default function MyProfile() {
  const viewer = useViewer();
  return viewer && <ProfileView username={viewer.username} />;
}
