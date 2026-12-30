import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { api } from "@/lib/api";
import { invalidate } from "@/lib/data";
import { colors } from "@/lib/theme";
import type { ContributionDTO } from "@/types";
import { Button, styles } from "./ui";

export function giftTitle({ isOwner, person, wish }: ContributionDTO) {
  const what = wish ? `“${wish.title}”` : "a deleted wish";
  return isOwner ? `${person.username} wants to chip in on ${what}` : `You offered to chip in on ${person.username}’s ${what}`;
}

/** Accept or decline for the wish owner, withdraw for the contributor, otherwise the outcome. */
export function GiftStatus({ gift, onWithdrawn }: { gift: ContributionDTO; onWithdrawn?: () => void }) {
  const [busy, setBusy] = useState(false);

  async function run(method: "PATCH" | "DELETE", body?: unknown) {
    setBusy(true);
    try {
      await api(`/api/contributions/${gift.id}`, method, body);
      if (method === "DELETE") onWithdrawn?.();
      invalidate();
    } catch (e) {
      Alert.alert("Could not update", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (gift.status !== "pending") {
    return <Text style={{ fontWeight: "600", color: colors.muted }}>{gift.status === "accepted" ? "Accepted" : "Declined"}</Text>;
  }
  return gift.isOwner ? (
    <View style={styles.row}>
      <Button grow title="Accept" disabled={busy} onPress={() => void run("PATCH", { status: "accepted" })} />
      <Button grow title="Decline" variant="secondary" disabled={busy} onPress={() => void run("PATCH", { status: "declined" })} />
    </View>
  ) : (
    <View style={styles.row}>
      <Text style={{ flex: 1, color: colors.muted }}>Waiting for an answer</Text>
      <Button title="Withdraw" variant="secondary" disabled={busy} onPress={() => void run("DELETE")} />
    </View>
  );
}
