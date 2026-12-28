import type { UserSummary } from "@/types";

export function Avatar({ user, size = 40 }: { user: UserSummary; size?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  return user.profileImage ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.profileImage} alt="" style={style} referrerPolicy="no-referrer" className="shrink-0 rounded-full object-cover" />
  ) : (
    <span aria-hidden style={style} className="flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
      {(user.fullName || user.username).charAt(0).toUpperCase()}
    </span>
  );
}
