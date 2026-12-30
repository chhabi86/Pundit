"use client";

import { useState } from "react";
import { messages } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

export function PremiumAccessForm({
  lang,
  reason,
  onUnlocked,
}: {
  lang: Lang;
  reason: string;
  onUnlocked: () => void;
}) {
  const m = messages(lang);
  const [purpose, setPurpose] = useState<"access" | "premier">("access");
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<"email" | "phone" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/premium/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contact,
        purpose,
        lang,
        company_website: String(data.get("company_website") ?? ""),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; channel?: "email" | "phone" };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error || m.errorGeneric);
      return;
    }
    setSent(payload.channel === "phone" ? "phone" : "email");
  }

  async function unlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/premium/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contact,
        code,
        purpose,
        lang,
        company_website: String(data.get("company_website") ?? ""),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(payload.error || m.premiumBadCode);
      return;
    }
    onUnlocked();
  }

  return (
    <div className="card grid gap-4 p-6">
      <h2 className="font-serif text-2xl text-indigo">{m.premiumNeedAccess}</h2>
      <p className="leading-7">{reason}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn" type="button" aria-pressed={purpose === "access"} onClick={() => { setPurpose("access"); setSent(null); }}>
          {m.premiumSendCode}
        </button>
        <button className="btn" type="button" aria-pressed={purpose === "premier"} onClick={() => { setPurpose("premier"); setSent(null); }}>
          {m.premiumPremier}
        </button>
      </div>
      <p className="text-sm text-muted">{purpose === "premier" ? m.premiumPremierLead : m.premiumAskCode}</p>
      <form className="grid gap-3" onSubmit={sendCode}>
        <div className="hp" aria-hidden="true">
          <label htmlFor="premium_website">Website</label>
          <input id="premium_website" name="company_website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="premium_contact">{m.premiumContact}</label>
          <input id="premium_contact" name="contact" value={contact} onChange={(event) => setContact(event.target.value)} required maxLength={160} />
        </div>
        <button className="btn btn-primary w-fit" type="submit" disabled={busy}>
          {m.premiumSendCode}
        </button>
      </form>
      {sent ? <p role="status">{sent === "phone" ? m.premiumPhoneSent : m.premiumEmailSent}</p> : null}
      {sent ? (
        <form className="grid gap-3" onSubmit={unlock}>
          <div className="hp" aria-hidden="true">
            <label htmlFor="premium_website_code">Website</label>
            <input id="premium_website_code" name="company_website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor="premium_code">{m.premiumEnterCode}</label>
            <input id="premium_code" name="code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} required maxLength={12} />
          </div>
          <p className="text-sm text-muted">{m.premiumValidHours}</p>
          <button className="btn btn-primary w-fit" type="submit" disabled={busy}>
            {m.premiumUnlock}
          </button>
        </form>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}
