import { notFound } from "next/navigation";
import { OwnerActions } from "@/components/wishlist/OwnerActions";
import { WishCard } from "@/components/wishlist/WishCard";
import { getViewer } from "@/lib/session";
import { getWish } from "@/services/wish.service";
import { orNull } from "@/utils/errors";

export default async function WishPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await getViewer();
  const wish = await orNull(getWish((await params).id, viewer?.id ?? null));
  if (!wish) notFound();
  return (
    <>
      <WishCard wish={wish} full />
      {wish.isOwner && <OwnerActions wishId={wish.id} />}
    </>
  );
}
