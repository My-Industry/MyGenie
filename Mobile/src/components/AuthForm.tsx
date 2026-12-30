import { Link } from "expo-router";
import { useState } from "react";
import { Text, View, type TextInputProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";
import { PrivacyField } from "./PrivacyField";
import { Button, Field, Screen, styles } from "./ui";

type Input = TextInputProps & { name: string; label: string };

const password: Partial<Input> = { secureTextEntry: true };
const FIELDS: Record<"login" | "register", Input[]> = {
  login: [
    { name: "identifier", label: "Username or email", autoComplete: "username" },
    { ...password, name: "password", label: "Password", autoComplete: "current-password" },
  ],
  register: [
    { name: "username", label: "Username", autoComplete: "username-new" },
    { name: "fullName", label: "Full name (optional)", autoComplete: "name", autoCapitalize: "words" },
    { name: "email", label: "Email", autoComplete: "email", keyboardType: "email-address" },
    { ...password, name: "password", label: "Password (at least 8 characters)", autoComplete: "new-password" },
    { ...password, name: "confirmPassword", label: "Confirm password", autoComplete: "new-password" },
  ],
};

export function AuthForm({ mode }: { mode: keyof typeof FIELDS }) {
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [isPrivate, setPrivate] = useState(false);
  const login = mode === "login";

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      // The server expects every field to be present.
      const fields = Object.fromEntries(FIELDS[mode].map((f) => [f.name, values[f.name] ?? ""]));
      await signIn(mode, login ? fields : { ...fields, accountType: isPrivate ? "private" : "public" });
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 24, paddingBottom: insets.bottom }}>
      <Screen center>
        <View>
          <Text style={{ textAlign: "center", fontSize: 28, fontWeight: "700", color: colors.text }}>{login ? "Welcome back" : "Create your account"}</Text>
          <Text style={{ textAlign: "center", color: colors.muted }}>Share what you wish for. Let your friends discover it.</Text>
        </View>
        <View style={[styles.card, { gap: 14 }]}>
          {FIELDS[mode].map(({ name, ...props }) => (
            <Field
              key={name}
              autoCapitalize="none"
              autoCorrect={false}
              {...props}
              value={values[name] ?? ""}
              onChangeText={(text) => setValues((v) => ({ ...v, [name]: text }))}
              error={error?.fields[name]}
            />
          ))}
          {!login && <PrivacyField isPrivate={isPrivate} onChange={setPrivate} />}
          {error && Object.keys(error.fields).length === 0 && <Text style={styles.error}>{error.message}</Text>}
          {login && (
            <Link href="/forgot-password" style={{ textAlign: "right", color: colors.brand700, fontWeight: "600" }}>
              Forgot password?
            </Link>
          )}
          <Button title={busy ? "Please wait…" : login ? "Log in" : "Sign up"} disabled={busy} onPress={submit} />
        </View>
        <Text style={{ textAlign: "center", color: colors.muted }}>
          {login ? "New here? " : "Already have an account? "}
          <Link replace href={login ? "/register" : "/login"} style={{ color: colors.brand700, fontWeight: "600" }}>
            {login ? "Sign up" : "Log in"}
          </Link>
        </Text>
      </Screen>
    </View>
  );
}
