"use client";
// The render function must live in a Client Component: functions cannot cross from server to client.
import { LoadMore } from "@/components/common/LoadMore";
import { WishCard } from "@/components/wishlist/WishCard";
import type { Page, WishDTO } from "@/types";

export function WishList({ initial, endpoint }: { initial: Page<WishDTO>; endpoint: string }) {
  return <LoadMore key={endpoint} initial={initial} endpoint={endpoint} render={(wish) => <WishCard wish={wish} />} />;
}
