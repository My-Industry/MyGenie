"use client";
import { LoadMore } from "@/components/common/LoadMore";
import type { Page, UserListItem } from "@/types";
import { UserRow } from "./UserRow";

export function UserList({ initial, endpoint }: { initial: Page<UserListItem>; endpoint: string }) {
  return <LoadMore key={endpoint} initial={initial} endpoint={endpoint} render={(u) => <UserRow user={u} signedIn />} />;
}
