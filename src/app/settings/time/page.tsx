import { TimeManagement } from "@/components/settings/TimeManagement";
import { requireViewer } from "@/lib/session";

export default async function TimePage() {
  await requireViewer("/settings/time");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Time management</h1>
      <TimeManagement />
    </>
  );
}
