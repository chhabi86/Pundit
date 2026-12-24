"use client";

import { useState } from "react";
import { messages } from "@/lib/i18n";
import { PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function JoinForm({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/join", {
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
  }

  if (status === "done") {
    return (
      <div className="card p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{m.joinSuccessTitle}</h2>
        <p className="mt-3 leading-7">{m.joinSuccess}</p>
      </div>
    );
  }

  return (
    <form className="card relative grid gap-4 p-6" onSubmit={onSubmit}>
      <div className="hp" aria-hidden="true">
        <label htmlFor="company_website">Website</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="name">{m.name}</label>
        <input id="name" name="name" required maxLength={120} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="email">{m.email}</label>
          <input id="email" name="email" type="email" maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="phone">{m.phone}</label>
          <input id="phone" name="phone" type="tel" maxLength={24} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="bio_en">{m.bio}</label>
        <textarea id="bio_en" name="bio_en" required maxLength={2000} />
      </div>
      <div className="field">
        <label htmlFor="specialties">{m.specialties}</label>
        <input id="specialties" name="specialties" required maxLength={200} />
      </div>
      <div className="field">
        <label htmlFor="languages">{m.languagesLabel}</label>
        <input id="languages" name="languages" required maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="experience_years">{m.experience}</label>
        <input id="experience_years" name="experience_years" type="number" min={0} max={80} defaultValue={1} />
      </div>
      <div className="field">
        <label htmlFor="place_id">{m.placeLabel}</label>
        <select id="place_id" name="place_id" defaultValue="etna-oh">
          {PLACES.map((place) => (
            <option key={place.id} value={place.id}>
              {lang === "ne" ? `${place.cityNe}, ${place.countryNe}` : `${place.city}, ${place.country}`}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="address">{m.addressVisit}</label>
        <input id="address" name="address" maxLength={200} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="offers_in_person" value="yes" defaultChecked />
        {m.modeInPerson}
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="offers_virtual" value="yes" defaultChecked />
        {m.modeVirtual}
      </label>
      {status === "error" ? (
        <p className="text-sm text-[#b4532a]" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? m.sending : m.submitJoin}
      </button>
    </form>
  );
}
