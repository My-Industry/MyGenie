"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/utils/client";
import { PasswordField } from "./PasswordField";

export function ResetPasswordForm() {
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/reset-password", "POST", { ...data, token: window.location.hash.slice(1) });
      setDone(true);
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-7rem)] w-full max-w-sm flex-col justify-center md:min-h-[calc(100svh-4rem)]">
      <h1 className="mb-6 text-center text-2xl font-bold">Choose a new password</h1>
      {done ? (
        <div className="card space-y-4 p-5">
          <p role="status">Your password has been changed. You can now log in with it, on the web or in the app.</p>
          {/* A full load, so a session ended by the reset is not shown as still signed in. */}
          <a className="btn-primary block w-full text-center" href="/login">Log in</a>
        </div>
      ) : (
        <form method="post" onSubmit={submit} className="card space-y-4 p-5">
          <PasswordField name="password" label="New password (at least 8 characters)" error={error?.fields.password} />
          <PasswordField name="confirmPassword" label="Confirm new password" error={error?.fields.confirmPassword} />
          {error && !error.fields.password && !error.fields.confirmPassword && (
            <p role="alert" className="text-sm text-red-700">{error.message}</p>
          )}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : "Change password"}</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm">
        <Link className="font-semibold text-brand-700" href="/forgot-password">Request a new link</Link>
      </p>
    </div>
  );
}
