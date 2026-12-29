import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { requireViewer } from "@/lib/session";

export default async function EditProfilePage() {
  const viewer = await requireViewer("/profile/edit");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Edit profile</h1>
      <ProfileForm me={viewer} />
      <ChangePasswordForm />
    </>
  );
}
