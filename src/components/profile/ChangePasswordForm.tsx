"use client";
import { useState, type FormEvent } from "react";
import { PasswordField } from "@/components/common/PasswordField";
import { api, ApiError } from "@/utils/client";

export function ChangePasswordForm() {
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      await api("/api/users/me/password", "POST", data);
      form.reset();
      setDone(true);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="card mt-6 space-y-4 p-5">
      <h2 className="text-lg font-bold">Change password</h2>
      <PasswordField name="currentPassword" label="Current password" autoComplete="current-password" error={error?.fields.currentPassword} />
      <PasswordField name="password" label="New password (at least 8 characters)" error={error?.fields.password} />
      <PasswordField name="confirmPassword" label="Confirm new password" error={error?.fields.confirmPassword} />
      {error && Object.keys(error.fields).length === 0 && <p role="alert" className="text-sm text-red-700">{error.message}</p>}
      {done && <p role="status" className="text-sm text-green-700">Password changed. Other devices have been logged out.</p>}
      <button className="btn-secondary w-full" disabled={busy}>{busy ? "Saving…" : "Change password"}</button>
    </form>
  );
}
