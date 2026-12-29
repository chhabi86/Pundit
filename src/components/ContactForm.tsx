"use client";

import { useState } from "react";
import type { Lang } from "@/lib/site";
import { messages } from "@/lib/i18n";

export function ContactForm({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/forms/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...data, lang }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setError(payload.error || m.errorGeneric);
      return;
    }
    setStatus("done");
    form.reset();
  }

  if (status === "done") {
    return (
      <div className="card mt-8 max-w-xl p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{m.contactSuccessTitle}</h2>
        <p className="mt-3 leading-7">{m.contactSuccess}</p>
      </div>
    );
  }

  return (
    <form className="card relative mt-8 grid max-w-xl gap-4 p-6" onSubmit={onSubmit} noValidate>
      <div className="hp" aria-hidden="true">
        <label htmlFor="company_website">Website</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="contact_name">{m.name}</label>
        <input id="contact_name" name="name" required maxLength={120} autoComplete="name" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="contact_email">{m.email}</label>
          <input id="contact_email" name="email" type="email" maxLength={160} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="contact_phone">{m.phone}</label>
          <input id="contact_phone" name="phone" type="tel" maxLength={24} autoComplete="tel" />
        </div>
      </div>
      <p className="hint">{m.contactHint}</p>
      <div className="field">
        <label htmlFor="contact_message">{m.contactMessage}</label>
        <textarea id="contact_message" name="message" required maxLength={4000} />
      </div>
      {status === "error" ? <p className="text-sm text-saffron" role="alert">{error}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? m.sending : m.submitContact}
      </button>
    </form>
  );
}
