"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { WishDTO } from "@/types";
import { api } from "@/utils/client";

export function ChipInButton({ wishId, initial }: { wishId: string; initial: WishDTO["contribution"] }) {
  const router = useRouter();
  const [contribution, setContribution] = useState(initial);
  const [busy, setBusy] = useState(false);

  if (contribution) {
    const labels = { pending: "Chip-in requested", accepted: "Chat about this gift", declined: "Chip-in declined" };
    return <Link href={`/gifts/${contribution.id}`} className="btn-secondary w-full">{labels[contribution.status]}</Link>;
  }

  async function chipIn() {
    setBusy(true);
    try {
      const result = await api<{ contribution: WishDTO["contribution"] }>(`/api/wishes/${wishId}/contributions`, "POST");
      setContribution(result.contribution);
      router.refresh();
    } catch (e) {
      // Signed-out visitors can browse public wishes, but need an account to chip in.
      if ((e as Error).message === "Please log in to continue") router.push("/login");
      else window.alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <button onClick={chipIn} disabled={busy} className="btn-primary w-full">{busy ? "Sending…" : "Chip in"}</button>;
}
