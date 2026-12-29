import { useState } from "react";
import { Alert } from "react-native";
import { api } from "@/lib/api";
import { invalidate } from "@/lib/data";
import { Button } from "./ui";

export function FollowButton({ userId, following }: { userId: string; following: boolean }) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      await api(`/api/users/${userId}/follow`, following ? "DELETE" : "POST");
      invalidate();
    } catch (e) {
      Alert.alert("Could not update", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button title={following ? "Unfollow" : "Follow"} variant={following ? "secondary" : "primary"} disabled={busy} onPress={toggle} />
  );
}
