import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Chips, Screen, styles } from "@/components/ui";
import { colors } from "@/lib/theme";
import { dayKey, readLimit, readUsage, recordUsage, saveLimit } from "@/lib/usage";

const LIMITS = ["Off", "15 min", "30 min", "60 min", "120 min"] as const;

const duration = (seconds: number) =>
  seconds < 3600 ? `${Math.round(seconds / 60)} min` : `${Math.floor(seconds / 3600)} h ${Math.round((seconds % 3600) / 60)} min`;

export default function TimeManagement() {
  const [usage, setUsage] = useState<Record<string, number>>({});
  const [limit, setLimit] = useState(0);

  useEffect(() => {
    void (async () => {
      await recordUsage(true);
      setUsage(await readUsage());
      setLimit(await readLimit());
    })();
  }, []);

  const today = dayKey();
  const days = Object.entries(usage).sort().reverse();
  return (
    <Screen>
      <View style={[styles.card, { alignItems: "center", gap: 4 }]}>
        <Text style={{ fontSize: 30, fontWeight: "700", color: colors.text }}>{duration(usage[today] ?? 0)}</Text>
        <Text style={{ color: colors.muted }}>on MyGenie today, on this phone</Text>
      </View>
      <View style={{ gap: 8 }}>
        <Text style={styles.label}>Remind me to take a break after</Text>
        <Chips
          options={LIMITS}
          value={LIMITS.find((l) => (parseInt(l) || 0) === limit) ?? "Off"}
          onChange={(l) => {
            const minutes = parseInt(l) || 0;
            setLimit(minutes);
            void saveLimit(minutes);
          }}
        />
      </View>
      <View style={[styles.card, { gap: 10 }]}>
        {days.map(([day, seconds]) => (
          <View key={day} style={[styles.row, { justifyContent: "space-between" }]}>
            <Text style={{ color: colors.text }}>{day === today ? "Today" : day}</Text>
            <Text style={{ color: colors.muted }}>{duration(seconds)}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
