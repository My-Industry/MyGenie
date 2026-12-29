import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { colors } from "@/lib/theme";
import type { UserListItem } from "@/types";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { styles } from "./ui";

export function UserRow({ user }: { user: UserListItem }) {
  return (
    <View style={[styles.card, styles.row, { padding: 12, gap: 12 }]}>
      <Pressable
        accessibilityRole="link"
        style={[styles.row, { flex: 1, gap: 12 }]}
        onPress={() => router.push({ pathname: "/user/[username]", params: { username: user.username } })}
      >
        <Avatar user={user} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontWeight: "600", color: colors.text }}>{user.username}</Text>
          <Text numberOfLines={1} style={{ color: colors.muted }}>{user.fullName}</Text>
        </View>
      </Pressable>
      {!user.isSelf && <FollowButton userId={user.id} following={user.isFollowing} />}
    </View>
  );
}
