import { Text, View } from "react-native";
import { colors } from "@/lib/theme";
import type { UserSummary } from "@/types";
import { RemoteImage } from "./RemoteImage";

export function Avatar({ user, size = 40 }: { user: UserSummary; size?: number }) {
  const circle = { width: size, height: size, borderRadius: size / 2 };
  return user.profileImage ? (
    <RemoteImage uri={user.profileImage} style={circle} contentFit="cover" />
  ) : (
    <View style={[circle, { backgroundColor: colors.brand100, alignItems: "center", justifyContent: "center" }]}>
      <Text style={{ fontSize: size * 0.42, fontWeight: "600", color: colors.brand700 }}>
        {(user.fullName || user.username).charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
