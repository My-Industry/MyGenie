import { router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { ChangePassword } from "@/components/ChangePassword";
import { ImageField } from "@/components/ImageField";
import { PrivacyField } from "@/components/PrivacyField";
import { Button, Field, Screen, styles } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth, useViewer } from "@/lib/auth";
import { invalidate } from "@/lib/data";
import type { Me } from "@/types";

export default function EditProfile() {
  const me = useViewer();
  return me && <ProfileForm me={me} />;
}

function ProfileForm({ me }: { me: Me }) {
  const { setUser } = useAuth();
  const [profileImage, setProfileImage] = useState(me.profileImage ?? "");
  const [fullName, setFullName] = useState(me.fullName);
  const [bio, setBio] = useState(me.bio);
  const [isPrivate, setPrivate] = useState(me.isPrivate);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const { user } = await api<{ user: Me }>("/api/users/me", "PATCH", { fullName, bio, profileImage, isPrivate });
      setUser(user);
      invalidate();
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen>
      <ImageField label="Profile picture" value={profileImage} onChange={setProfileImage} onBusy={setUploading} />
      <Field label="Full name" value={fullName} onChangeText={setFullName} maxLength={80} />
      <Field label="Bio" value={bio} onChangeText={setBio} multiline maxLength={300} />
      <PrivacyField isPrivate={isPrivate} onChange={setPrivate} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={busy ? "Saving…" : "Save profile"} disabled={busy || uploading} onPress={submit} />
      <ChangePassword />
    </Screen>
  );
}
