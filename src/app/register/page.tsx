import { redirect } from "next/navigation";
import { AuthForm } from "@/components/common/AuthForm";
import { getViewer } from "@/lib/session";

export default async function RegisterPage() {
  if (await getViewer()) redirect("/home");
  return <AuthForm mode="register" next="/profile/edit" />;
}
