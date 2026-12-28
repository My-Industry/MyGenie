"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ImageInput } from "@/components/common/ImageInput";
import {
  CATEGORIES, CURRENCIES, PRIORITIES, PRIORITY_LABELS, VISIBILITIES, type WishDTO, type WishType,
} from "@/types";
import { api, ApiError } from "@/utils/client";

const VISIBILITY_HELP = {
  public: "Public – anyone can view",
  followers: "Followers – only people who follow you",
  private: "Private – only you",
};

export function WishForm({ wish }: { wish?: WishDTO }) {
  const router = useRouter();
  const [type, setType] = useState<WishType>(wish?.type ?? "manual");
  const [image, setImage] = useState(wish?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const product = type === "product";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = { ...Object.fromEntries(new FormData(event.currentTarget)), type, image };
    setBusy(true);
    setError(null);
    try {
      const { wish: saved } = await api<{ wish: WishDTO }>(
        wish ? `/api/wishes/${wish.id}` : "/api/wishes",
        wish ? "PATCH" : "POST",
        { productUrl: "", ...data },
      );
      router.push(`/wishes/${saved.id}`);
      router.refresh();
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  }

  const fieldError = (name: string) =>
    error?.fields[name] && <span className="mt-1 block text-sm text-red-700">{error.fields[name]}</span>;

  return (
    <form method="post" onSubmit={submit} className="card space-y-4 p-5">
      <div className="flex gap-2" role="group" aria-label="Wish type">
        {(["manual", "product"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`flex-1 ${type === t ? "btn-primary" : "btn-secondary"}`}>
            {t === "manual" ? "Manual wish" : "Product link"}
          </button>
        ))}
      </div>
      {product && (
        <label className="block">
          <span className="label">Product URL</span>
          <input className="input" name="productUrl" type="url" required maxLength={2048} defaultValue={wish?.productUrl ?? ""} placeholder="https://…" />
          {fieldError("productUrl")}
        </label>
      )}
      <label className="block">
        <span className="label">{product ? "Product name" : "Title"}</span>
        <input className="input" name="title" required maxLength={120} defaultValue={wish?.title} />
        {fieldError("title")}
      </label>
      <label className="block">
        <span className="label">Description</span>
        <textarea className="input" name="description" rows={3} maxLength={2000} defaultValue={wish?.description} />
        {fieldError("description")}
      </label>
      <div>
        <ImageInput label={product ? "Product image" : "Image"} value={image} onChange={setImage} onBusy={setUploading} allowUrl />
        {fieldError("image")}
      </div>
      <div className="grid grid-cols-[1fr_7rem] gap-3">
        <label className="block">
          <span className="label">Estimated price (optional)</span>
          <input className="input" name="estimatedPrice" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={wish?.estimatedPrice ?? ""} />
          {fieldError("estimatedPrice")}
        </label>
        <label className="block">
          <span className="label">Currency</span>
          <select className="input" name="currency" defaultValue={wish?.currency ?? "INR"}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="label">Category</span>
          <select className="input" name="category" defaultValue={wish?.category ?? "Other"}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="label">Priority</span>
          <select className="input" name="priority" defaultValue={wish?.priority ?? "want"}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="label">Who can see this</span>
        <select className="input" name="visibility" defaultValue={wish?.visibility ?? "followers"}>
          {VISIBILITIES.map((v) => <option key={v} value={v}>{VISIBILITY_HELP[v]}</option>)}
        </select>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error.message}</p>}
      <button className="btn-primary w-full" disabled={busy || uploading}>
        {busy ? "Saving…" : wish ? "Save changes" : "Publish wish"}
      </button>
    </form>
  );
}
