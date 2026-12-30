import { notFound } from "next/navigation";
import { GiftThread } from "@/components/gifts/GiftThread";
import { requireViewer } from "@/lib/session";
import { getContribution } from "@/services/contribution.service";
import { orNull } from "@/utils/errors";

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/gifts/${id}`);
  const thread = await orNull(getContribution(id, viewer.id));
  if (!thread) notFound();
  return <GiftThread initial={thread} />;
}
