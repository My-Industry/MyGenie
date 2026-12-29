import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, RefreshControl, View } from "react-native";
import { Button, Loading, Screen, styles } from "@/components/ui";
import { WishCard } from "@/components/WishCard";
import { api } from "@/lib/api";
import { invalidate, useResource } from "@/lib/data";
import type { WishDTO } from "@/types";

export default function WishScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, refresh, refreshing } = useResource<{ wish: WishDTO }>(`/api/wishes/${encodeURIComponent(id)}`);
  const [deleted, setDeleted] = useState(false);
  const wish = data?.wish;
  if (deleted) return null;
  if (!wish) return <Loading error={error?.message} retry={refresh} />;

  async function remove() {
    try {
      await api(`/api/wishes/${id}`, "DELETE");
      // Hide first, so reloading does not flash "Wish not found" while leaving.
      setDeleted(true);
      router.back();
      invalidate();
    } catch (e) {
      Alert.alert("Could not delete", (e as Error).message);
    }
  }

  const confirm = () =>
    Alert.alert("Delete this wish?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => void remove() },
    ]);

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <WishCard wish={wish} full />
      {wish.isOwner && (
        <View style={styles.row}>
          <Button grow title="Edit" variant="secondary" onPress={() => router.push({ pathname: "/wish/[id]/edit", params: { id } })} />
          <Button grow title="Delete" variant="danger" onPress={confirm} />
        </View>
      )}
    </Screen>
  );
}
