import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { invalidate } from "@/lib/data";
import { colors } from "@/lib/theme";
import type { UserListItem } from "@/types";
import { Avatar } from "./Avatar";
import { Button, styles } from "./ui";

export function FollowRequest({ user }: { user: UserListItem }) {
  const [busy, setBusy] = useState(false);

  async function answer(method: "POST" | "DELETE") {
    setBusy(true);
    try {
      await api(`/api/follow-requests/${user.id}`, method);
    } catch (e) {
      Alert.alert("Could not update", (e as Error).message);
    }
    invalidate();
    setBusy(false);
  }

  return (
    <View style={[styles.card, { gap: 12, padding: 12 }]}>
      <Pressable
        accessibilityRole="link"
        style={[styles.row, { gap: 12 }]}
        onPress={() => router.push({ pathname: "/user/[username]", params: { username: user.username } })}
      >
        <Avatar user={user} />
        <Text numberOfLines={1} style={{ flex: 1, fontWeight: "600", color: colors.text }}>{user.username}</Text>
      </Pressable>
      <View style={styles.row}>
        <Button grow title="Approve" disabled={busy} onPress={() => void answer("POST")} />
        <Button grow title="Decline" variant="secondary" disabled={busy} onPress={() => void answer("DELETE")} />
      </View>
    </View>
  );
}
