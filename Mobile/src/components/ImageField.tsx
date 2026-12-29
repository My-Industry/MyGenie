import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Text, View } from "react-native";
import { api } from "@/lib/api";
import { colors } from "@/lib/theme";
import { RemoteImage } from "./RemoteImage";
import { Button, Field, styles } from "./ui";

/** Pick a photo to upload, or (optionally) paste an image address. The value is the image URL. */
export function ImageField({ label, value, onChange, onBusy, allowUrl }: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onBusy: (busy: boolean) => void;
  allowUrl?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick() {
    setError("");
    try {
      // The system photo picker needs no library permission.
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", allowsEditing: true, quality: 0.7 });
      if (result.canceled) return;
      const file = new File(result.assets[0].uri);
      if (file.size > 4 * 1024 * 1024) return setError("Image must be 4 MB or smaller");
      setBusy(true);
      onBusy(true);
      const form = new FormData();
      form.append("file", file as unknown as Blob);
      onChange((await api<{ url: string }>("/api/uploads", "POST", form)).url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.label}>{label}</Text>
      {value ? <RemoteImage uri={value} style={{ width: 96, height: 96, borderRadius: 10 }} contentFit="cover" /> : null}
      <View style={styles.row}>
        <Button title={busy ? "Uploading…" : value ? "Change photo" : "Choose photo"} variant="secondary" disabled={busy} onPress={pick} />
        {value ? <Button title="Remove" variant="danger" disabled={busy} onPress={() => onChange("")} /> : null}
      </View>
      {allowUrl && !value.startsWith("/api/") && (
        <Field
          label="…or paste an image URL"
          value={value}
          onChangeText={onChange}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.muted}
        />
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
