import { router } from "expo-router";
import { PagedList } from "@/components/PagedList";
import { Empty } from "@/components/ui";
import { WishCard } from "@/components/WishCard";
import type { WishDTO } from "@/types";

export default function Home() {
  return (
    <PagedList<WishDTO>
      path="/api/feed"
      render={(wish) => <WishCard wish={wish} />}
      empty={
        <Empty
          title="Follow people to see their wishes here."
          action="Find people"
          onPress={() => router.navigate({ pathname: "/explore", params: { tab: "people" } })}
        />
      }
    />
  );
}
