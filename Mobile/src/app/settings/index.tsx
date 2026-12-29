import Ionicons from "@expo/vector-icons/Ionicons";
import { router, type Href } from "expo-router";
import type { ComponentProps } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { Screen, styles } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";

type Item = { title: string; icon: ComponentProps<typeof Ionicons>["name"]; href?: Href };

// Items without a destination are not built yet and say so.
const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: "Your account",
    items: [
      { title: "Edit profile and password", icon: "person-circle-outline", href: "/edit-profile" },
      { title: "Your activity", icon: "stats-chart-outline", href: "/settings/activity" },
      { title: "Notifications", icon: "notifications-outline", href: "/settings/notifications" },
      { title: "Time management", icon: "time-outline", href: "/settings/time" },
    ],
  },
  {
    title: "Who can see your content",
    items: [
      { title: "Profile privacy", icon: "lock-closed-outline" },
      { title: "Close friends", icon: "star-outline" },
      { title: "Blocked users", icon: "ban-outline" },
      { title: "Activity in friends' feed", icon: "newspaper-outline" },
    ],
  },
];

function Row({ title, icon, color = colors.text, note, onPress }: Omit<Item, "href"> & {
  color?: string;
  note?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { gap: 14, paddingVertical: 14 }, (pressed || !onPress) && styles.dim]}
    >
      <Ionicons name={icon} size={22} color={color} />
      <Text style={{ flex: 1, fontSize: 16, color }}>{title}</Text>
      {note ? <Text style={{ color: colors.muted, fontSize: 12 }}>{note}</Text> : null}
      {onPress && !note ? <Ionicons name="chevron-forward" size={18} color={colors.muted} /> : null}
    </Pressable>
  );
}

export default function Settings() {
  const { signOut } = useAuth();
  const logOut = () =>
    Alert.alert("Log out?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: () => void signOut().catch((e: Error) => Alert.alert("Could not log out", e.message)),
      },
    ]);

  return (
    <Screen>
      {SECTIONS.map((section) => (
        <View key={section.title}>
          <Text style={styles.label}>{section.title}</Text>
          <View style={[styles.card, { paddingVertical: 2 }]}>
            {section.items.map(({ href, ...item }) => (
              <Row
                key={item.title}
                {...item}
                note={href ? undefined : "Coming soon"}
                onPress={href ? () => router.push(href) : undefined}
              />
            ))}
          </View>
        </View>
      ))}
      <View style={[styles.card, { paddingVertical: 2 }]}>
        <Row title="Log out" icon="log-out-outline" color={colors.danger} onPress={logOut} />
      </View>
    </Screen>
  );
}
