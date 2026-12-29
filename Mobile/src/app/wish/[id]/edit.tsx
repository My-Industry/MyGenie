import { router, useLocalSearchParams } from "expo-router";
import { Loading } from "@/components/ui";
import { WishForm } from "@/components/WishForm";
import { useResource } from "@/lib/data";
import type { WishDTO } from "@/types";

export default function EditWish() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, refresh } = useResource<{ wish: WishDTO }>(`/api/wishes/${encodeURIComponent(id)}`);
  if (!data) return <Loading error={error?.message} retry={refresh} />;
  return <WishForm wish={data.wish} onSaved={() => router.back()} />;
}
