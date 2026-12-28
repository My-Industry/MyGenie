import { notFound } from "next/navigation";
import { WishForm } from "@/components/wishlist/WishForm";
import { requireViewer } from "@/lib/session";
import { getWish } from "@/services/wish.service";
import { orNull } from "@/utils/errors";

export default async function EditWishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/wishes/${id}/edit`);
  const wish = await orNull(getWish(id, viewer.id));
  if (!wish?.isOwner) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Edit wish</h1>
      <WishForm wish={wish} />
    </>
  );
}
