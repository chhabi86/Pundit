"use client";

import React, { useState } from "react";
import type { Lang } from "@/lib/site";
import { messages } from "@/lib/i18n";

export function QuestionForm({ lang, defaultDate, defaultTime }: { lang: Lang; defaultDate: string; defaultTime: string }) {
  const m = messages(lang);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/forms/ask", {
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
      <div className="card p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{m.questionSuccessTitle}</h2>
        <p className="mt-3 leading-7">{m.questionSuccess}</p>
        <button type="button" className="btn btn-primary mt-5" onClick={() => setStatus("idle")}>
          {m.anotherQuestion}
        </button>
      </div>
    );
  }

  return (
    <form className="card relative grid gap-4 p-6" onSubmit={onSubmit} noValidate>
      <div className="hp" aria-hidden="true">
        <label htmlFor="company_website">Website</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="name">{m.name}</label>
        <input id="name" name="name" required maxLength={120} autoComplete="name" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="email">{m.email}</label>
          <input id="email" name="email" type="email" maxLength={160} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="phone">{m.phone}</label>
          <input id="phone" name="phone" type="tel" maxLength={24} autoComplete="tel" />
        </div>
      </div>
      <p className="hint">{m.contactHint}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="field">
          <label htmlFor="birth_date">
            {m.birthDate} <span className="hint">({m.optional})</span>
          </label>
          <input id="birth_date" name="birth_date" type="date" defaultValue={defaultDate} />
        </div>
        <div className="field">
          <label htmlFor="birth_time">
            {m.birthTime} <span className="hint">({m.optional})</span>
          </label>
          <input id="birth_time" name="birth_time" type="time" defaultValue={defaultTime} />
        </div>
        <div className="field">
          <label htmlFor="birth_place">
            {m.birthPlace} <span className="hint">({m.optional})</span>
          </label>
          <input id="birth_place" name="birth_place" maxLength={160} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="question">{m.question}</label>
        <textarea id="question" name="question" required maxLength={4000} />
      </div>
      {status === "error" ? (
        <p className="text-sm text-saffron" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? m.sending : m.submitQuestion}
      </button>
    </form>
  );
}
