// The single definition of who may see a wish. Every read path goes through this.
import type { Visibility } from "@/types";

/** Query filter for one owner's wishes as seen by `viewerId`. */
export function visibleTo(viewerId: string | null, ownerId: string, isFollower: boolean) {
  if (viewerId === ownerId) return {};
  const allowed: Visibility[] = isFollower ? ["public", "followers"] : ["public"];
  return { visibility: { $in: allowed } };
}
