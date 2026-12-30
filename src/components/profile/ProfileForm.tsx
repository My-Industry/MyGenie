"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ImageInput } from "@/components/common/ImageInput";
import { PrivacyField } from "@/components/common/PrivacyField";
import type { Me } from "@/types";
import { api } from "@/utils/client";

export function ProfileForm({ me }: { me: Me }) {
  const router = useRouter();
  const [profileImage, setProfileImage] = useState(me.profileImage ?? "");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { accountType, ...data } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      await api("/api/users/me", "PATCH", { ...data, profileImage, isPrivate: accountType === "private" });
      router.push("/profile");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="card space-y-4 p-5">
      <ImageInput label="Profile picture" value={profileImage} onChange={setProfileImage} onBusy={setUploading} />
      <label className="block">
        <span className="label">Full name</span>
        <input className="input" name="fullName" maxLength={80} defaultValue={me.fullName} />
      </label>
      <label className="block">
        <span className="label">Bio</span>
        <textarea className="input" name="bio" rows={3} maxLength={300} defaultValue={me.bio} />
      </label>
      <PrivacyField isPrivate={me.isPrivate} />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn-primary w-full" disabled={busy || uploading}>{busy ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
