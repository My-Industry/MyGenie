import { Text, View } from "react-native";
import { PagedList } from "@/components/PagedList";
import { Empty, styles } from "@/components/ui";
import { WishCard } from "@/components/WishCard";
import { useViewer } from "@/lib/auth";
import { useResource } from "@/lib/data";
import { colors } from "@/lib/theme";
import type { Profile, WishDTO } from "@/types";

export default function Activity() {
  const viewer = useViewer();
  return viewer && <ActivityFor username={viewer.username} />;
}

function ActivityFor({ username }: { username: string }) {
  const { data, refresh } = useResource<{ profile: Profile }>(`/api/users/${username}`);
  const p = data?.profile;
  return (
    <PagedList<WishDTO>
      path={`/api/users/${username}/wishes`}
      onRefresh={() => void refresh()}
      header={
        <View style={{ gap: 12 }}>
          {p && (
            <View style={[styles.card, styles.row, { justifyContent: "space-around" }]}>
              {([["Wishes", p.wishesCount], ["Followers", p.followersCount], ["Following", p.followingCount]] as const).map(
                ([label, count]) => (
                  <View key={label} style={{ alignItems: "center" }}>
                    <Text style={{ fontSize: 22, fontWeight: "700", color: colors.text }}>{count}</Text>
                    <Text style={{ color: colors.muted }}>{label}</Text>
                  </View>
                ),
              )}
            </View>
          )}
          <Text style={styles.label}>Wishes you have shared</Text>
        </View>
      }
      render={(wish) => <WishCard wish={wish} />}
      empty={<Empty title="You haven't shared a wish yet." />}
    />
  );
}
