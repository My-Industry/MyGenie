import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Field, Screen, styles } from "@/components/ui";
import { api } from "@/lib/api";
import { colors } from "@/lib/theme";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      setSent((await api<{ message: string }>("/api/auth/forgot-password", "POST", { email })).message);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen center>
      <Text style={{ color: colors.muted }}>We will email you a link to choose a new password. It opens in your browser.</Text>
      <View style={[styles.card, { gap: 14 }]}>
        {sent ? (
          <Text style={{ color: colors.text }}>{sent} Check your spam folder too.</Text>
        ) : (
          <>
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" autoCapitalize="none" autoCorrect={false} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button title={busy ? "Please wait…" : "Send reset link"} disabled={busy || !email.trim()} onPress={submit} />
          </>
        )}
      </View>
      <Button title="Back to log in" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
