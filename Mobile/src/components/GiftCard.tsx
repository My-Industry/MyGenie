import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { colors } from "@/lib/theme";
import type { ContributionDTO } from "@/types";
import { Avatar } from "./Avatar";
import { GiftStatus, giftTitle } from "./GiftStatus";
import { Button, styles } from "./ui";

export function GiftCard({ gift }: { gift: ContributionDTO }) {
  const open = () => router.push({ pathname: "/gift/[id]", params: { id: gift.id } });
  return (
    <View style={[styles.card, { gap: 12, padding: 12 }, gift.unread && { borderColor: colors.brand600, borderWidth: 2 }]}>
      <Pressable accessibilityRole="link" onPress={open} style={[styles.row, { gap: 12 }]}>
        <Avatar user={gift.person} />
        <Text style={{ flex: 1, color: colors.text, fontWeight: gift.unread ? "700" : "400" }}>{giftTitle(gift)}</Text>
      </Pressable>
      <GiftStatus gift={gift} />
      {gift.status === "accepted" && <Button title={gift.unread ? "Chat (new)" : "Chat"} onPress={open} />}
    </View>
  );
}
