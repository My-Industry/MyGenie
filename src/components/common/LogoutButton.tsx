"use client";
import { api } from "@/utils/client";

export function LogoutButton() {
  return (
    <button
      className="btn-secondary"
      onClick={async () => {
        await api("/api/auth/logout", "POST").then(
          () => window.location.assign("/login"),
          (e: Error) => window.alert(e.message),
        );
      }}
    >
      Log out
    </button>
  );
}
