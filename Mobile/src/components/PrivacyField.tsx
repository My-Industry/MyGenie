import { Text, View } from "react-native";
import { colors } from "@/lib/theme";
import { Segmented, styles } from "./ui";

export function PrivacyField({ isPrivate, onChange }: { isPrivate: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>Account type</Text>
      <Segmented
        value={isPrivate ? "private" : "public"}
        onChange={(key) => onChange(key === "private")}
        options={[{ key: "public", label: "Public" }, { key: "private", label: "Private" }]}
      />
      <Text style={{ color: colors.muted }}>
        {isPrivate
          ? "Only people you approve can follow you and see your wishes."
          : "Anyone can follow you and see your public wishes."}
      </Text>
    </View>
  );
}
