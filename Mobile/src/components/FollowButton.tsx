import { useState } from "react";
import { Alert } from "react-native";
import { api } from "@/lib/api";
import { invalidate } from "@/lib/data";
import type { FollowStatus } from "@/types";
import { Button } from "./ui";

const LABELS: Record<FollowStatus, string> = { none: "Follow", requested: "Requested", following: "Unfollow" };

export function FollowButton({ userId, status }: { userId: string; status: FollowStatus }) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      // A second press on "Requested" withdraws the request.
      await api(`/api/users/${userId}/follow`, status === "none" ? "POST" : "DELETE");
      invalidate();
    } catch (e) {
      Alert.alert("Could not update", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button title={LABELS[status]} variant={status === "none" ? "primary" : "secondary"} disabled={busy} onPress={toggle} />
  );
}
