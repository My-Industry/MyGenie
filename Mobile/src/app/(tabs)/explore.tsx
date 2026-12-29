import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { RefreshControl, View } from "react-native";
import { PagedList } from "@/components/PagedList";
import { Chips, Empty, Field, Loading, Screen, Segmented, styles } from "@/components/ui";
import { UserRow } from "@/components/UserRow";
import { WishCard } from "@/components/WishCard";
import { useResource } from "@/lib/data";
import { CATEGORIES, type UserListItem, type WishDTO } from "@/types";

type Tab = "wishes" | "people";

export default function Explore() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab: Tab = params.tab === "people" ? "people" : "wishes";
  const tabs = (
    <Segmented<Tab>
      value={tab}
      onChange={(t) => router.setParams({ tab: t })}
      options={[{ key: "wishes", label: "Wishes" }, { key: "people", label: "People" }]}
    />
  );
  return tab === "people" ? <People tabs={tabs} /> : <Wishes tabs={tabs} />;
}

function Wishes({ tabs }: { tabs: React.ReactElement }) {
  const [category, setCategory] = useState<string>("All");
  return (
    // The controls sit outside the list so the chips keep their scroll position between categories.
    <View style={{ flex: 1 }}>
      <View style={[styles.screen, { paddingBottom: 0 }]}>
        {tabs}
        <Chips scroll options={["All", ...CATEGORIES]} value={category} onChange={setCategory} />
      </View>
      <PagedList<WishDTO>
        key={category}
        path={category === "All" ? "/api/explore" : `/api/explore?category=${category}`}
        render={(wish) => <WishCard wish={wish} />}
        empty={<Empty title="No public wishes here yet." />}
      />
    </View>
  );
}

function People({ tabs }: { tabs: React.ReactElement }) {
  const [query, setQuery] = useState("");
  const { data, error, refresh, refreshing } = useResource<{ items: UserListItem[] }>(
    `/api/search/users?q=${encodeURIComponent(query)}`,
  );
  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      {tabs}
      <Field
        label="Search by username" value={query} onChangeText={setQuery}
        autoCapitalize="none" autoCorrect={false} returnKeyType="search"
      />
      {!data ? (
        <Loading error={error?.message} retry={refresh} />
      ) : data.items.length ? (
        data.items.map((user) => <UserRow key={user.id} user={user} />)
      ) : (
        <Empty title="No users found." />
      )}
    </Screen>
  );
}
