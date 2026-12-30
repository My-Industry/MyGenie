import { router } from "expo-router";
import { Text } from "react-native";
import { PagedList } from "@/components/PagedList";
import { Empty, Loading, styles } from "@/components/ui";
import { WishCard } from "@/components/WishCard";
import { useResource } from "@/lib/data";
import type { Page, WishDTO } from "@/types";

export default function Home() {
  const feed = useResource<Page<WishDTO>>("/api/feed");
  if (!feed.data) return <Loading error={feed.error?.message} retry={feed.refresh} />;
  const render = (wish: WishDTO) => <WishCard wish={wish} />;
  const empty = (
    <Empty
      title="No public wishes yet."
      action="Find people"
      onPress={() => router.navigate({ pathname: "/explore", params: { tab: "people" } })}
    />
  );
  if (feed.data.items.length) return <PagedList<WishDTO> key="feed" path="/api/feed" render={render} empty={empty} />;
  // Nothing from followed people yet (a new account, say): show what others share publicly.
  return (
    <PagedList<WishDTO>
      key="discover"
      path="/api/explore"
      header={<Text style={styles.label}>Public wishes from others. Follow people to fill your feed.</Text>}
      onRefresh={() => void feed.reload()}
      render={render}
      empty={empty}
    />
  );
}
