"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/utils/client";

export function OwnerActions({ wishId }: { wishId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm("Delete this wish? This cannot be undone.")) return;
    setBusy(true);
    try {
      await api(`/api/wishes/${wishId}`, "DELETE");
      router.replace("/profile");
      router.refresh();
    } catch (e) {
      window.alert((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 flex gap-2">
      <Link href={`/wishes/${wishId}/edit`} className="btn-secondary flex-1">Edit</Link>
      <button onClick={remove} disabled={busy} className="btn-danger flex-1">Delete</button>
    </div>
  );
}
