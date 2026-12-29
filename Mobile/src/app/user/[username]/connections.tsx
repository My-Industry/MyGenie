import { Stack, useLocalSearchParams } from "expo-router";
import { Connections } from "@/components/Connections";
import { Loading } from "@/components/ui";
import { useViewer } from "@/lib/auth";
import { useResource } from "@/lib/data";
import type { Profile } from "@/types";

export default function UserConnections() {
  const { username, tab } = useLocalSearchParams<{ username: string; tab?: string }>();
  const viewer = useViewer();
  const { data, error, refresh } = useResource<{ profile: Profile }>(`/api/users/${encodeURIComponent(username)}`);
  return (
    <>
      <Stack.Screen options={{ title: `@${username}` }} />
      {data ? (
        <Connections
          userId={data.profile.id}
          initial={tab === "following" ? "following" : "followers"}
          own={data.profile.id === viewer?.id}
        />
      ) : (
        <Loading error={error?.message} retry={refresh} />
      )}
    </>
  );
}
