import { useRef, type ReactNode } from "react";
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type RefreshControlProps, type ScrollViewInstance, type TextInputProps,
} from "react-native";
import { colors } from "@/lib/theme";

type Variant = "primary" | "secondary" | "danger";

export function Button({ title, onPress, variant = "primary", disabled, grow }: {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  grow?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, styles[variant], grow && styles.grow, (pressed || disabled) && styles.dim]}
    >
      <Text style={[styles.buttonText, variant === "primary" && { color: "#fff" }, variant === "danger" && { color: colors.danger }]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, error, style, ...input }: TextInputProps & { label: string; error?: string }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, input.multiline && styles.multiline, style]}
        {...input}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

/** Single choice. `scroll` keeps a long set on one line. */
export function Chips<T extends string>({ options, value, onChange, label = (o) => o, scroll }: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label?: (option: T) => string;
  scroll?: boolean;
}) {
  const chips = options.map((o) => (
    <Pressable
      key={o}
      accessibilityRole="button"
      accessibilityState={{ selected: o === value }}
      onPress={() => onChange(o)}
      style={[styles.chip, o === value && styles.chipActive]}
    >
      <Text style={[styles.chipText, o === value && { color: "#fff" }]}>{label(o)}</Text>
    </Pressable>
  ));
  return scroll ? (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>{chips}</ScrollView>
  ) : (
    <View style={[styles.row, { flexWrap: "wrap" }]}>{chips}</View>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => (
        <Pressable
          key={o.key}
          accessibilityRole="tab"
          accessibilityState={{ selected: o.key === value }}
          onPress={() => onChange(o.key)}
          style={[styles.segment, o.key === value && styles.segmentActive]}
        >
          <Text style={[styles.buttonText, o.key !== value && { color: colors.muted }]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Empty({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return (
    <View style={[styles.card, { alignItems: "center", gap: 16, padding: 32 }]}>
      <Text style={{ color: colors.muted, textAlign: "center" }}>{title}</Text>
      {action && onPress ? <Button title={action} onPress={onPress} /> : null}
    </View>
  );
}

/** Spinner while loading, message and retry if loading failed. */
export function Loading({ error, retry }: { error?: string; retry?: () => void }) {
  return (
    <View style={styles.center}>
      {error ? (
        <>
          <Text style={[styles.error, { textAlign: "center" }]}>{error}</Text>
          {retry && <Button title="Try again" variant="secondary" onPress={retry} />}
        </>
      ) : (
        <ActivityIndicator size="large" color={colors.brand600} />
      )}
    </View>
  );
}

/** A scrolling screen that keeps inputs above the keyboard. */
export function Screen({ children, refreshControl, center, stickToEnd }: {
  children: ReactNode;
  /** Keeps the newest content in view, for a chat. */
  stickToEnd?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  center?: boolean;
}) {
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "android" ? "padding" : undefined}>
      <ScrollView
        ref={scroll}
        onContentSizeChange={stickToEnd ? () => scroll.current?.scrollToEnd() : undefined}
        contentContainerStyle={[styles.screen, center && styles.centerForm]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        refreshControl={refreshControl}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const styles = StyleSheet.create({
  screen: { padding: 16, gap: 16 },
  centerForm: { flexGrow: 1, justifyContent: "center" },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 32 },
  row: { flexDirection: "row", gap: 8, alignItems: "center" },
  button: { borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11, alignItems: "center", borderWidth: 1 },
  primary: { backgroundColor: colors.brand600, borderColor: colors.brand600 },
  secondary: { backgroundColor: colors.card, borderColor: "#cbd5e1" },
  danger: { backgroundColor: colors.card, borderColor: "#fecaca" },
  grow: { flex: 1 },
  dim: { opacity: 0.6 },
  buttonText: { fontWeight: "600", color: colors.text },
  label: { fontWeight: "500", color: "#334155", marginBottom: 4 },
  input: {
    backgroundColor: colors.card, borderColor: "#cbd5e1", borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text,
  },
  multiline: { minHeight: 90, textAlignVertical: "top" },
  error: { color: colors.danger, marginTop: 4 },
  chip: {
    borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1,
  },
  chipActive: { backgroundColor: colors.brand600, borderColor: colors.brand600 },
  chipText: { fontWeight: "500", fontSize: 13, color: colors.text },
  segmented: { flexDirection: "row", backgroundColor: colors.border, borderRadius: 12, padding: 4, gap: 4 },
  segment: { flex: 1, borderRadius: 9, paddingVertical: 8, alignItems: "center" },
  segmentActive: { backgroundColor: colors.card },
});
