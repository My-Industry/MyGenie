import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Avatar } from "@/components/Avatar";
import { GiftStatus, giftTitle } from "@/components/GiftStatus";
import { Button, Loading, Screen, styles } from "@/components/ui";
import { api } from "@/lib/api";
import { invalidate, usePoll, useResource } from "@/lib/data";
import { colors } from "@/lib/theme";
import type { ContributionDTO, MessageDTO } from "@/types";

type Thread = { contribution: ContributionDTO; messages: MessageDTO[] };

/** One chip-in: its status and, once accepted, the chat. New messages are fetched every few seconds. */
export default function GiftScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const path = `/api/contributions/${encodeURIComponent(id)}`;
  const { data, error, reload } = useResource<Thread>(path);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState("");
  const [gone, setGone] = useState(false);
  usePoll(reload, 5000);

  // Opening the thread marked it read, so let the badge and list catch up.
  const seen = useRef(false);
  useEffect(() => {
    if (!data || seen.current) return;
    seen.current = true;
    invalidate();
  }, [data]);

  if (gone) return null;
  if (!data) return <Loading error={error?.message} retry={reload} />;
  const { contribution: gift, messages } = data;

  async function send() {
    if (!text.trim()) return;
    setBusy(true);
    setSendError("");
    try {
      await api(`${path}/messages`, "POST", { text });
      setText("");
      await reload();
    } catch (e) {
      setSendError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen stickToEnd>
      <View style={[styles.card, { gap: 12 }]}>
        <Pressable
          accessibilityRole="link"
          style={[styles.row, { gap: 12 }]}
          onPress={() => router.push({ pathname: "/user/[username]", params: { username: gift.person.username } })}
        >
          <Avatar user={gift.person} />
          <Text style={{ flex: 1, color: colors.text }}>{giftTitle(gift)}</Text>
        </Pressable>
        {gift.wish && (
          <Button title="View wish" variant="secondary" onPress={() => router.push({ pathname: "/wish/[id]", params: { id: gift.wish!.id } })} />
        )}
        <GiftStatus
          gift={gift}
          onWithdrawn={() => {
            // Hide first, so reloading does not flash "Gift not found" while leaving.
            setGone(true);
            router.back();
          }}
        />
      </View>
      {gift.status === "accepted" && (
        <>
          {messages.map((m) => (
            <View
              key={m.id}
              style={{
                alignSelf: m.mine ? "flex-end" : "flex-start", maxWidth: "80%", borderRadius: 16,
                paddingHorizontal: 12, paddingVertical: 8, backgroundColor: m.mine ? colors.brand600 : colors.card,
              }}
            >
              <Text style={{ color: m.mine ? "#fff" : colors.text }}>{m.text}</Text>
            </View>
          ))}
          {!messages.length && <Text style={{ textAlign: "center", color: colors.muted }}>Say hello and plan the gift.</Text>}
          <View style={styles.row}>
            <TextInput
              accessibilityLabel="Message" placeholder="Message" placeholderTextColor={colors.muted}
              style={[styles.input, { flex: 1 }]} value={text} onChangeText={setText} maxLength={1000} multiline
            />
            <Button title="Send" disabled={busy} onPress={() => void send()} />
          </View>
          {sendError ? <Text style={styles.error}>{sendError}</Text> : null}
        </>
      )}
    </Screen>
  );
}
