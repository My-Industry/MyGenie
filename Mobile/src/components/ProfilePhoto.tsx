import { useState } from "react";
import { Alert, Pressable, Text } from "react-native";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { invalidate } from "@/lib/data";
import { choosePhoto } from "@/lib/photo";
import { colors } from "@/lib/theme";
import type { Me, UserSummary } from "@/types";
import { Avatar } from "./Avatar";

/** Your own avatar: tap to take or pick a new photo, saved straight away. */
export function ProfilePhoto({ user }: { user: UserSummary }) {
  const { setUser } = useAuth();
  const [busy, setBusy] = useState(false);

  async function save(getUrl: () => Promise<string | null>) {
    setBusy(true);
    try {
      const profileImage = await getUrl();
      if (profileImage === null) return;
      setUser((await api<{ user: Me }>("/api/users/me", "PATCH", { profileImage })).user);
      invalidate();
    } catch (e) {
      Alert.alert("Could not change your photo", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={() => choosePhoto(Boolean(user.profileImage), (getUrl) => void save(getUrl))}
      style={{ alignItems: "center", gap: 4 }}
    >
      <Avatar user={user} size={72} />
      <Text style={{ fontSize: 12, fontWeight: "600", color: colors.brand700 }}>
        {busy ? "Saving…" : user.profileImage ? "Change photo" : "Add photo"}
      </Text>
    </Pressable>
  );
}
