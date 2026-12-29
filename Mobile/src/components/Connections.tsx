import { router } from "expo-router";
import { useState } from "react";
import type { UserListItem } from "@/types";
import { PagedList } from "./PagedList";
import { Empty, Segmented } from "./ui";
import { UserRow } from "./UserRow";

type Tab = "followers" | "following";

export function Connections({ userId, initial, own }: { userId: string; initial: Tab; own?: boolean }) {
  const [tab, setTab] = useState<Tab>(initial);
  return (
    <PagedList<UserListItem>
      key={tab}
      path={`/api/users/${userId}/${tab}`}
      header={
        <Segmented
          value={tab}
          onChange={setTab}
          options={[{ key: "following", label: "Following" }, { key: "followers", label: "Followers" }]}
        />
      }
      render={(user) => <UserRow user={user} />}
      empty={
        tab === "followers" ? (
          <Empty title="No followers yet." />
        ) : own ? (
          <Empty
            title="You aren't following anyone yet."
            action="Find people"
            onPress={() => router.navigate({ pathname: "/explore", params: { tab: "people" } })}
          />
        ) : (
          <Empty title="Not following anyone yet." />
        )
      }
    />
  );
}
