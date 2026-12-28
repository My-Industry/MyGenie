import { WishForm } from "@/components/wishlist/WishForm";
import { requireViewer } from "@/lib/session";

export default async function CreateWishPage() {
  await requireViewer("/create-wish");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Make a wish</h1>
      <WishForm />
    </>
  );
}
