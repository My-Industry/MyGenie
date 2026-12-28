"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/utils/client";

export function FollowButton({ userId, initial, signedIn }: { userId: string; initial: boolean; signedIn: boolean }) {
  const router = useRouter();
  const [following, setFollowing] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!signedIn) return router.push("/login");
    setBusy(true);
    try {
      await api(`/api/users/${userId}/follow`, following ? "DELETE" : "POST");
      setFollowing(!following);
      router.refresh();
    } catch (e) {
      window.alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button onClick={toggle} disabled={busy} className={following ? "btn-secondary" : "btn-primary"}>
      {following ? "Unfollow" : "Follow"}
    </button>
  );
}
