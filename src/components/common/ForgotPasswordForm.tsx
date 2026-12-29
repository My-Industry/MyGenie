"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/utils/client";

export function ForgotPasswordForm() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      setSent((await api<{ message: string }>("/api/auth/forgot-password", "POST", data)).message);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-7rem)] w-full max-w-sm flex-col justify-center md:min-h-[calc(100svh-4rem)]">
      <h1 className="text-center text-2xl font-bold">Forgot your password?</h1>
      <p className="mb-6 text-center text-slate-600">We&apos;ll email you a link to choose a new one.</p>
      {sent ? (
        <p role="status" className="card p-5">{sent} Check your spam folder too.</p>
      ) : (
        <form method="post" onSubmit={submit} className="card space-y-4 p-5">
          <label className="block">
            <span className="label">Email</span>
            <input className="input" name="email" type="email" autoComplete="email" required />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : "Send reset link"}</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm">
        <Link className="font-semibold text-brand-700" href="/login">Back to log in</Link>
      </p>
    </div>
  );
}
