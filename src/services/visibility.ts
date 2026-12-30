// The single definition of who may see a wish. Every read path goes through this.
import type { Visibility } from "@/types";

/** Query filter for one owner's wishes as seen by `viewerId`. */
export function visibleTo(viewerId: string | null, ownerId: string, isFollower: boolean, ownerPrivate: boolean) {
  if (viewerId === ownerId) return {};
  // A private account shows nothing, not even "public" wishes, until it approves the follower.
  const allowed: Visibility[] = isFollower ? ["public", "followers"] : ownerPrivate ? [] : ["public"];
  return { visibility: { $in: allowed } };
}
