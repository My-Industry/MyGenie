import { router } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";
import { useAuth } from "@/lib/auth";
import { useResource } from "@/lib/data";
import { colors } from "@/lib/theme";
import type { Profile, WishDTO } from "@/types";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { PagedList } from "./PagedList";
import { Button, Empty, Loading, styles } from "./ui";
import { WishCard } from "./WishCard";

export function ProfileView({ username }: { username: string }) {
  const { signOut } = useAuth();
  const { data, error, refresh } = useResource<{ profile: Profile }>(`/api/users/${encodeURIComponent(username)}`);
  const profile = data?.profile;
  if (!profile) return <Loading error={error?.message} retry={refresh} />;

  const connections = (tab: "followers" | "following", count: number) => (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push({ pathname: "/user/[username]/connections", params: { username: profile.username, tab } })}
    >
      <Text style={{ color: colors.text }}><Text style={{ fontWeight: "700" }}>{count}</Text> {tab}</Text>
    </Pressable>
  );

  const header = (
    <View style={[styles.card, { gap: 14 }]}>
      <View style={[styles.row, { gap: 14 }]}>
        <Avatar user={profile} size={72} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontSize: 20, fontWeight: "700", color: colors.text }}>
            {profile.fullName || profile.username}
          </Text>
          <Text numberOfLines={1} style={{ color: colors.muted }}>@{profile.username}</Text>
        </View>
      </View>
      {profile.bio ? <Text style={{ color: colors.text }}>{profile.bio}</Text> : null}
      <View style={[styles.row, { gap: 20 }]}>
        <Text style={{ color: colors.text }}><Text style={{ fontWeight: "700" }}>{profile.wishesCount}</Text> wishes</Text>
        {connections("followers", profile.followersCount)}
        {connections("following", profile.followingCount)}
      </View>
      <View style={styles.row}>
        {profile.isSelf ? (
          <>
            <Button title="Edit profile" variant="secondary" onPress={() => router.push("/edit-profile")} />
            <Button
              title="Log out"
              variant="secondary"
              onPress={() => void signOut().catch((e: Error) => Alert.alert("Could not log out", e.message))}
            />
          </>
        ) : (
          <FollowButton userId={profile.id} following={profile.isFollowing} />
        )}
      </View>
    </View>
  );

  return (
    <PagedList<WishDTO>
      path={`/api/users/${profile.username}/wishes`}
      header={header}
      onRefresh={() => void refresh()}
      render={(wish) => <WishCard wish={wish} />}
      empty={
        profile.isSelf ? (
          <Empty title="You haven't shared a wish yet." action="Create your first wish" onPress={() => router.navigate("/create")} />
        ) : (
          <Empty title="No wishes you can see yet." />
        )
      }
    />
  );
}
