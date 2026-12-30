import Link from "next/link";
import { Avatar } from "@/components/common/Avatar";
import { PRIORITY_LABELS, VISIBILITY_LABELS, type WishDTO } from "@/types";
import { formatDate, formatPrice } from "@/utils/format";
import { ChipInButton } from "./ChipInButton";

const PRIORITY_STYLE = { must: "bg-rose-100 text-rose-800", want: "bg-sky-100 text-sky-800", dream: "bg-brand-100 text-brand-700" };

export function WishCard({ wish, full = false }: { wish: WishDTO; full?: boolean }) {
  return (
    <article className="card overflow-hidden">
      <header className="flex items-center gap-3 p-4">
        <Link href={`/profile/${wish.owner.username}`} className="flex min-w-0 items-center gap-3">
          <Avatar user={wish.owner} />
          <span className="truncate font-semibold">{wish.owner.username}</span>
        </Link>
        <span className="ml-auto shrink-0 text-xs text-slate-500">{formatDate(wish.createdAt)}</span>
      </header>
      {wish.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={wish.image} alt={wish.title} loading="lazy" referrerPolicy="no-referrer" className="aspect-4/3 w-full bg-slate-100 object-contain" />
      )}
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold break-words">
            {full ? wish.title : <Link href={`/wishes/${wish.id}`} className="hover:underline">{wish.title}</Link>}
          </h2>
          {wish.estimatedPrice !== null && (
            <span className="shrink-0 font-semibold">{formatPrice(wish.estimatedPrice, wish.currency)}</span>
          )}
        </div>
        {wish.description && (
          <p className={`break-words whitespace-pre-line text-slate-700 ${full ? "" : "line-clamp-3"}`}>{wish.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`chip ${PRIORITY_STYLE[wish.priority]}`}>{PRIORITY_LABELS[wish.priority]}</span>
          <span className="chip bg-slate-100 text-slate-700">{wish.category}</span>
          {wish.isOwner && <span className="chip border border-slate-200 text-slate-500">{VISIBILITY_LABELS[wish.visibility]}</span>}
          {wish.productUrl && (
            <a href={wish.productUrl} target="_blank" rel="noopener noreferrer nofollow" className="ml-auto text-sm font-semibold text-brand-700 hover:underline">
              View product ↗
            </a>
          )}
        </div>
        {!wish.isOwner && <ChipInButton wishId={wish.id} initial={wish.contribution} />}
      </div>
    </article>
  );
}
