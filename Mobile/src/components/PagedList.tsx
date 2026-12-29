import type { ReactElement } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { usePaged } from "@/lib/data";
import { colors } from "@/lib/theme";
import { Loading, styles } from "./ui";

/** An infinite, pull-to-refresh list over a cursor-paginated endpoint. */
export function PagedList<T extends { id: string }>({ path, render, header, empty, onRefresh }: {
  path: string;
  render: (item: T) => ReactElement;
  header?: ReactElement;
  empty: ReactElement;
  onRefresh?: () => void;
}) {
  const list = usePaged<T>(path);
  return (
    <FlatList
      data={list.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => render(item)}
      contentContainerStyle={styles.screen}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      ListEmptyComponent={list.items ? empty : list.error ? undefined : <View style={{ paddingTop: 32 }}><Loading /></View>}
      ListFooterComponent={list.error ? <Text style={[styles.error, { textAlign: "center" }]}>{list.error}</Text> : undefined}
      onEndReached={() => void list.loadMore()}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl
          refreshing={list.refreshing}
          onRefresh={() => {
            onRefresh?.();
            void list.refresh();
          }}
          tintColor={colors.brand600}
          colors={[colors.brand600]}
        />
      }
    />
  );
}
