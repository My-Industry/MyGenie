import { router } from "expo-router";
import { WishForm } from "@/components/WishForm";

export default function Create() {
  return <WishForm onSaved={(wish) => router.push({ pathname: "/wish/[id]", params: { id: wish.id } })} />;
}
