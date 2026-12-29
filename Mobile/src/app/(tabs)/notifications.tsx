import { Text } from "react-native";
import { PagedList } from "@/components/PagedList";
import { Empty, styles } from "@/components/ui";
import { UserRow } from "@/components/UserRow";
import { useViewer } from "@/lib/auth";
import type { UserListItem } from "@/types";

export default function Notifications() {
  const viewer = useViewer();
  return (
    viewer && (
      <PagedList<UserListItem>
        path={`/api/users/${viewer.id}/followers`}
        header={<Text style={styles.label}>People who started following you</Text>}
        render={(user) => <UserRow user={user} />}
        empty={<Empty title="Nothing new yet." />}
      />
    )
  );
}
