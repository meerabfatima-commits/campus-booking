"use client";

import { getSession, signIn } from "next-auth/react";
import { useState } from "react";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);
    const result = await signIn("credentials", {
      username: form.get("username"),
      password: form.get("password"),
      redirect: false,
    });
    if (result?.ok) {
      const session = await getSession();
      window.location.assign(callbackUrl ?? (session?.user.role === "staff" ? "/staff" : "/dashboard"));
      return;
    }
    setPending(false);
    setError(
      result?.error === "CredentialsSignin"
        ? "Wrong username or password."
        : "The booking service is not responding. Please try again.",
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <label className="block font-medium">
        Username
        <input name="username" required autoComplete="username" className="field font-normal" />
      </label>
      <label className="block font-medium">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="field font-normal" />
      </label>
      {error && <p role="alert" className="alert">{error}</p>}
      <button disabled={pending} className="btn">{pending ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
