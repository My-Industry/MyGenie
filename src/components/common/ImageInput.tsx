"use client";
import { useState } from "react";
import { api } from "@/utils/client";

/** Upload a file, or (optionally) paste an image address. The value is the image URL. */
export function ImageInput({ label, value, onChange, onBusy, allowUrl = false }: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onBusy: (busy: boolean) => void;
  allowUrl?: boolean;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setError("");
    if (file.size > 5 * 1024 * 1024) return setError("Image must be 5 MB or smaller");
    const form = new FormData();
    form.set("file", file);
    setBusy(true);
    onBusy(true);
    try {
      onChange((await api<{ url: string }>("/api/uploads", "POST", form)).url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      {value && (
        <div className="mb-2 flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" referrerPolicy="no-referrer" className="h-24 w-24 rounded-lg object-cover" />
          <button type="button" className="text-sm text-red-700 underline" onClick={() => onChange("")}>Remove</button>
        </div>
      )}
      <input
        type="file"
        aria-label={label}
        accept="image/jpeg,image/png,image/webp,image/gif"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
          e.target.value = "";
        }}
        className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-700"
      />
      {allowUrl && !value.startsWith("/api/") && (
        <input className="input mt-2" type="url" aria-label={`${label} address`} placeholder="…or paste an image URL" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {busy && <p className="mt-1 text-sm text-slate-500">Uploading…</p>}
      {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
