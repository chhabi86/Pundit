"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const key = String(new FormData(event.currentTarget).get("key") ?? "");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key }),
    });
    setPending(false);
    if (!response.ok) {
      setError("The admin key was not accepted.");
      return;
    }
    router.refresh();
  }

  return (
    <form className="card mx-auto mt-16 max-w-md p-6" onSubmit={onSubmit}>
      <h1 className="font-serif text-3xl text-indigo">MandavPanchang admin</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Admin access is limited to the owner. Enter the admin access key from App Secrets.
      </p>
      <div className="field mt-4">
        <label htmlFor="key">Admin access key</label>
        <input id="key" name="key" type="password" autoComplete="current-password" required />
      </div>
      {error ? (
        <p className="mt-3 text-sm text-[#b4532a]" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-primary mt-4" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Open admin"}
      </button>
    </form>
  );
}
