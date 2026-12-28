import { redirect } from "next/navigation";
import { AuthForm } from "@/components/common/AuthForm";
import { getViewer } from "@/lib/session";
import { safeNext } from "@/utils/client";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await getViewer()) redirect(next);
  return <AuthForm mode="login" next={next} />;
}
