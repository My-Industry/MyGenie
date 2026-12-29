// Copied from ../src/types/index.ts: keep the two in step.
export const CATEGORIES = [
  "Technology", "Fashion", "Books", "Travel", "Home",
  "Sports", "Gaming", "Photography", "Experiences", "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PRIORITIES = ["must", "want", "dream"] as const;
export type Priority = (typeof PRIORITIES)[number];
export const PRIORITY_LABELS: Record<Priority, string> = { must: "Must Have", want: "Want", dream: "Dream Wish" };

export const VISIBILITIES = ["public", "followers", "private"] as const;
export type Visibility = (typeof VISIBILITIES)[number];
export const VISIBILITY_LABELS: Record<Visibility, string> = { public: "Public", followers: "Followers", private: "Private" };

export const CURRENCIES = ["INR", "USD", "EUR", "GBP"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const WISH_TYPES = ["manual", "product"] as const;
export type WishType = (typeof WISH_TYPES)[number];

export interface UserSummary {
  id: string;
  username: string;
  fullName: string;
  profileImage: string | null;
}

export interface UserListItem extends UserSummary {
  isFollowing: boolean;
  isSelf: boolean;
}

export interface Profile extends UserListItem {
  bio: string;
  followersCount: number;
  followingCount: number;
  wishesCount: number;
}

export interface Me extends UserSummary {
  email: string;
  bio: string;
}

export interface WishDTO {
  id: string;
  type: WishType;
  title: string;
  description: string;
  image: string | null;
  productUrl: string | null;
  estimatedPrice: number | null;
  currency: Currency;
  category: Category;
  priority: Priority;
  visibility: Visibility;
  createdAt: string;
  updatedAt: string;
  owner: UserSummary;
  isOwner: boolean;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}
