import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router/js-tabs";
import type { ComponentProps } from "react";
import { colors } from "@/lib/theme";

const TABS: { name: string; title: string; icon: ComponentProps<typeof Ionicons>["name"] }[] = [
  { name: "index", title: "Home", icon: "home-outline" },
  { name: "explore", title: "Explore", icon: "search-outline" },
  { name: "create", title: "Create", icon: "add-circle-outline" },
  { name: "connections", title: "Following", icon: "people-outline" },
  { name: "profile", title: "Profile", icon: "person-outline" },
];

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.brand700, tabBarInactiveTintColor: colors.muted }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={color as string} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
