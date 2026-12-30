import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { useEffect, type ComponentProps } from "react";
import { Pressable } from "react-native";
import { useViewer } from "@/lib/auth";
import { useResource } from "@/lib/data";
import { colors } from "@/lib/theme";

const TABS: { name: string; title: string; icon: ComponentProps<typeof Ionicons>["name"] }[] = [
  { name: "index", title: "Home", icon: "home-outline" },
  { name: "explore", title: "Explore", icon: "search-outline" },
  { name: "create", title: "Create", icon: "add-circle-outline" },
  { name: "notifications", title: "Notifications", icon: "notifications-outline" },
  { name: "connections", title: "Following", icon: "people-outline" },
  { name: "profile", title: "Profile", icon: "person-outline" },
];

function HeaderButton({ label, icon, onPress }: {
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ paddingHorizontal: 16 }}>
      <Ionicons name={icon} size={28} color={colors.text} />
    </Pressable>
  );
}

export default function TabLayout() {
  const viewer = useViewer();
  const { data, reload } = useResource<{ count: number }>("/api/notifications/count");
  // The tab bar is always mounted, so a plain timer keeps the badge current.
  useEffect(() => {
    const timer = setInterval(() => void reload(), 30_000);
    return () => clearInterval(timer);
  }, [reload]);
  // The profile tab has its own header: create on the left, username, menu on the right.
  const profileHeader = {
    headerTitle: viewer?.username,
    headerTitleAlign: "center" as const,
    headerLeft: () => <HeaderButton label="Create a wish" icon="add" onPress={() => router.navigate("/create")} />,
    headerRight: () => <HeaderButton label="Settings" icon="menu" onPress={() => router.push("/settings")} />,
  };
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.brand700, tabBarInactiveTintColor: colors.muted }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            ...(tab.name === "profile" ? profileHeader : {}),
            ...(tab.name === "notifications" ? { tabBarBadge: data?.count || undefined } : {}),
            tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={color as string} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
