"use client";

import { useState } from "react";

export function Login({ ready }: { ready: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const password = new FormData(e.currentTarget).get("password");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (res.ok) return location.reload();
      setError((await res.json().catch(() => ({}))).error ?? "Sign in did not work. Try again.");
    } catch {
      setError("No connection. Check your internet and try again.");
    }
    setBusy(false);
  };

  return (
    <main className="mx-auto grid min-h-svh w-[min(26rem,100%-2.5rem)] content-center py-16">
      <h1 className="narrow-type text-5xl">Portfolio dashboard</h1>
      {ready ? (
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          <input type="text" name="username" autoComplete="username" defaultValue="admin" hidden readOnly />
          <div>
            <label htmlFor="password" className="mb-1.5 block font-semibold">Password</label>
            <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" aria-describedby={error ? "login-error" : undefined} className="w-full rounded-lg border-[1.5px] border-line bg-surface px-3.5 py-3" />
            {error && <p id="login-error" role="alert" className="mt-2 font-medium text-g3">{error}</p>}
          </div>
          <button className="btn btn-main" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
          <a href="/" className="link text-center text-soft">Back to the site</a>
        </form>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          <p>The dashboard is locked until you choose a password.</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>In Vercel, open your project, then Settings, then Environment Variables.</li>
            <li>Add <code className="font-semibold">ADMIN_PASSWORD</code> with a password of 12 or more characters.</li>
            <li>Open Deployments and redeploy the latest one.</li>
          </ol>
        </div>
      )}
    </main>
  );
}
