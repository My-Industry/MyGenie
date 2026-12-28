"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/utils/client";

const FIELDS = {
  login: [
    { name: "identifier", label: "Username or email", type: "text", autoComplete: "username" },
    { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
  ],
  register: [
    { name: "username", label: "Username", type: "text", autoComplete: "username" },
    { name: "fullName", label: "Full name (optional)", type: "text", autoComplete: "name" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password (at least 8 characters)", type: "password", autoComplete: "new-password" },
    { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password" },
  ],
};

export function AuthForm({ mode, next }: { mode: keyof typeof FIELDS; next: string }) {
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    try {
      await api(`/api/auth/${mode}`, "POST", data);
      // A full load drops any client cache rendered while signed out.
      window.location.assign(next);
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm py-8">
      <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mb-6 text-slate-600">Share what you wish for. Let your friends discover it.</p>
      {/* method="post" keeps the password out of the URL if submitted before hydration. */}
      <form method="post" onSubmit={submit} className="card space-y-4 p-5">
        {FIELDS[mode].map((f) => (
          <label key={f.name} className="block">
            <span className="label">{f.label}</span>
            <input
              className="input"
              name={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              required={f.name !== "fullName"}
              autoCapitalize="none"
              aria-invalid={Boolean(error?.fields[f.name])}
            />
            {error?.fields[f.name] && <span className="mt-1 block text-sm text-red-700">{error.fields[f.name]}</span>}
          </label>
        ))}
        {error && Object.keys(error.fields).length === 0 && <p role="alert" className="text-sm text-red-700">{error.message}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        {mode === "login" ? "New here? " : "Already have an account? "}
        <Link className="font-semibold text-brand-700" href={mode === "login" ? "/register" : "/login"}>
          {mode === "login" ? "Sign up" : "Log in"}
        </Link>
      </p>
    </div>
  );
}
