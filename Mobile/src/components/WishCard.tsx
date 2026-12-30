import { router } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { formatDate, formatPrice } from "@/lib/format";
import { colors, priorityColors } from "@/lib/theme";
import { PRIORITY_LABELS, VISIBILITY_LABELS, type WishDTO } from "@/types";
import { Avatar } from "./Avatar";
import { ChipInButton } from "./ChipInButton";
import { RemoteImage } from "./RemoteImage";
import { styles as ui } from "./ui";

export function WishCard({ wish, full = false }: { wish: WishDTO; full?: boolean }) {
  const priority = priorityColors[wish.priority];
  const open = full ? undefined : () => router.push({ pathname: "/wish/[id]", params: { id: wish.id } });
  return (
    <View style={[ui.card, { padding: 0, overflow: "hidden" }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="link"
          style={[ui.row, { flex: 1 }]}
          onPress={() => router.push({ pathname: "/user/[username]", params: { username: wish.owner.username } })}
        >
          <Avatar user={wish.owner} />
          <Text numberOfLines={1} style={styles.owner}>{wish.owner.username}</Text>
        </Pressable>
        <Text style={styles.date}>{formatDate(wish.createdAt)}</Text>
      </View>
      <Pressable onPress={open} disabled={full}>
        {wish.image && <RemoteImage uri={wish.image} style={styles.image} contentFit="contain" accessibilityLabel={wish.title} />}
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{wish.title}</Text>
            {wish.estimatedPrice !== null && <Text style={styles.price}>{formatPrice(wish.estimatedPrice, wish.currency)}</Text>}
          </View>
          {wish.description ? (
            <Text numberOfLines={full ? undefined : 3} style={{ color: "#334155" }}>{wish.description}</Text>
          ) : null}
        </View>
      </Pressable>
      <View style={styles.tags}>
        <Text style={[styles.tag, { backgroundColor: priority.bg, color: priority.text }]}>{PRIORITY_LABELS[wish.priority]}</Text>
        <Text style={[styles.tag, { backgroundColor: "#f1f5f9", color: "#334155" }]}>{wish.category}</Text>
        {wish.isOwner && <Text style={[styles.tag, styles.outline]}>{VISIBILITY_LABELS[wish.visibility]}</Text>}
        {wish.productUrl && (
          <Pressable accessibilityRole="link" style={{ marginLeft: "auto" }} onPress={() => void Linking.openURL(wish.productUrl!)}>
            <Text style={{ color: colors.brand700, fontWeight: "600" }}>View product ↗</Text>
          </Pressable>
        )}
      </View>
      {!wish.isOwner && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
          <ChipInButton wish={wish} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  owner: { flexShrink: 1, fontWeight: "600", color: colors.text },
  date: { fontSize: 12, color: colors.muted },
  image: { width: "100%", aspectRatio: 4 / 3, backgroundColor: "#f1f5f9" },
  body: { paddingHorizontal: 14, paddingTop: 12, gap: 6 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  title: { flex: 1, fontSize: 18, fontWeight: "600", color: colors.text },
  price: { fontSize: 16, fontWeight: "600", color: colors.text },
  tags: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 14 },
  tag: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, fontSize: 12, fontWeight: "500", overflow: "hidden" },
  outline: { borderWidth: 1, borderColor: colors.border, color: colors.muted },
});
