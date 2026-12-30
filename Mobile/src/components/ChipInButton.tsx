import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { api } from "@/lib/api";
import type { WishDTO } from "@/types";
import { Button } from "./ui";

const LABELS = { pending: "Chip-in requested", accepted: "Chat about this gift", declined: "Chip-in declined" };

export function ChipInButton({ wish }: { wish: WishDTO }) {
  // Remembered here rather than reloading, which would throw away the list's later pages.
  const [sent, setSent] = useState<{ wish: WishDTO; contribution: WishDTO["contribution"] } | null>(null);
  const [busy, setBusy] = useState(false);
  const contribution = sent?.wish === wish ? sent.contribution : wish.contribution;

  if (contribution) {
    const { id, status } = contribution;
    return <Button title={LABELS[status]} variant="secondary" onPress={() => router.push({ pathname: "/gift/[id]", params: { id } })} />;
  }

  async function chipIn() {
    setBusy(true);
    try {
      const result = await api<{ contribution: WishDTO["contribution"] }>(`/api/wishes/${wish.id}/contributions`, "POST");
      setSent({ wish, contribution: result.contribution });
    } catch (e) {
      Alert.alert("Could not chip in", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <Button title={busy ? "Sending…" : "Chip in"} disabled={busy} onPress={chipIn} />;
}
