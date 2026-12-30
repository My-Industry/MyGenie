import { Text, View } from "react-native";
import { FollowRequest } from "@/components/FollowRequest";
import { GiftCard } from "@/components/GiftCard";
import { PagedList } from "@/components/PagedList";
import { Empty, styles } from "@/components/ui";
import { UserRow } from "@/components/UserRow";
import { useViewer } from "@/lib/auth";
import { usePoll, useResource } from "@/lib/data";
import type { ContributionDTO, UserListItem } from "@/types";

export default function Notifications() {
  const viewer = useViewer();
  const requests = useResource<{ items: UserListItem[] }>("/api/follow-requests");
  const gifts = useResource<{ items: ContributionDTO[] }>("/api/contributions");
  const reload = () => Promise.all([requests.reload(), gifts.reload()]);
  usePoll(reload, 15_000);

  const waiting = requests.data?.items ?? [];
  const offers = gifts.data?.items ?? [];
  const error = requests.error?.message ?? gifts.error?.message;
  const header = (
    <View style={{ gap: 12 }}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {waiting.length > 0 && <Text style={styles.label}>Follow requests</Text>}
      {waiting.map((user) => <FollowRequest key={user.id} user={user} />)}
      {offers.length > 0 && <Text style={styles.label}>Gifts</Text>}
      {offers.map((gift) => <GiftCard key={gift.id} gift={gift} />)}
      <Text style={styles.label}>People who started following you</Text>
    </View>
  );
  return (
    viewer && (
      <PagedList<UserListItem>
        path={`/api/users/${viewer.id}/followers`}
        header={header}
        onRefresh={() => void reload()}
        render={(user) => <UserRow user={user} />}
        empty={<Empty title="No followers yet." />}
      />
    )
  );
}
