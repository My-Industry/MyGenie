import { useState } from "react";
import { Text, View } from "react-native";
import { api, ApiError } from "@/lib/api";
import { colors } from "@/lib/theme";
import { Button, Field, styles } from "./ui";

const EMPTY = { currentPassword: "", password: "", confirmPassword: "" };
const LABELS: Record<keyof typeof EMPTY, string> = {
  currentPassword: "Current password",
  password: "New password (at least 8 characters)",
  confirmPassword: "Confirm new password",
};

export function ChangePassword() {
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      await api("/api/users/me/password", "POST", values);
      setValues(EMPTY);
      setDone(true);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={[styles.card, { gap: 14 }]}>
      <Text style={{ fontSize: 18, fontWeight: "700", color: colors.text }}>Change password</Text>
      {(Object.keys(EMPTY) as (keyof typeof EMPTY)[]).map((name) => (
        <Field
          key={name}
          label={LABELS[name]}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          value={values[name]}
          onChangeText={(text) => setValues((v) => ({ ...v, [name]: text }))}
          error={error?.fields[name]}
        />
      ))}
      {error && Object.keys(error.fields).length === 0 && <Text style={styles.error}>{error.message}</Text>}
      {done ? <Text style={{ color: colors.text }}>Password changed. Other devices have been logged out.</Text> : null}
      <Button title={busy ? "Saving…" : "Change password"} variant="secondary" disabled={busy} onPress={submit} />
    </View>
  );
}
