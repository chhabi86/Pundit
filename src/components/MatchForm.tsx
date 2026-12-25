"use client";

import { useState } from "react";
import { BirthPlaceFields } from "@/components/BirthPlaceFields";
import { messages } from "@/lib/i18n";
import { placeById, placeLabel } from "@/lib/places";
import { RASHIS } from "@/lib/rashis";
import type { Lang } from "@/lib/site";

type Match = {
  total: number;
  max: number;
  parts: { key: string; score: number; max: number }[];
  groom: { rashi: number; nakshatra: string; nakshatraNe: string };
  bride: { rashi: number; nakshatra: string; nakshatraNe: string };
};

export function MatchForm({ lang, placeId }: { lang: Lang; placeId: string }) {
  const m = messages(lang);
  const [result, setResult] = useState<Match | null>(null);
  const [error, setError] = useState("");
  const [calculatedFor, setCalculatedFor] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/matching", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        groom: {
          date: data.get("groom_date"),
          time: data.get("groom_time"),
          placeId: data.get("groom_place"),
        },
        bride: {
          date: data.get("bride_date"),
          time: data.get("bride_time"),
          placeId: data.get("bride_place"),
        },
      }),
    });
    const payload = (await response.json().catch(() => null)) as Match | null;
    if (!response.ok || !payload || !payload.parts) {
      setResult(null);
      setError(m.errorGeneric);
      return;
    }
    setCalculatedFor(
      `${m.groom}: ${placeLabel(placeById(String(data.get("groom_place") ?? "")), lang)} · ${m.bride}: ${placeLabel(placeById(String(data.get("bride_place") ?? "")), lang)}`,
    );
    setResult(payload);
  }

  return (
    <div className="grid gap-6">
      <form className="card grid gap-4 p-6" onSubmit={onSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <fieldset className="grid gap-3">
            <legend className="font-semibold text-indigo">{m.groom}</legend>
            <div className="field">
              <label htmlFor="groom_date">{m.birthDate}</label>
              <input id="groom_date" name="groom_date" type="date" required />
            </div>
            <div className="field">
              <label htmlFor="groom_time">{m.birthTime}</label>
              <input id="groom_time" name="groom_time" type="time" defaultValue="12:00" />
            </div>
            <BirthPlaceFields lang={lang} placeId={placeId} prefix="groom" />
          </fieldset>
          <fieldset className="grid gap-3">
            <legend className="font-semibold text-indigo">{m.bride}</legend>
            <div className="field">
              <label htmlFor="bride_date">{m.birthDate}</label>
              <input id="bride_date" name="bride_date" type="date" required />
            </div>
            <div className="field">
              <label htmlFor="bride_time">{m.birthTime}</label>
              <input id="bride_time" name="bride_time" type="time" defaultValue="12:00" />
            </div>
            <BirthPlaceFields lang={lang} placeId={placeId} prefix="bride" />
          </fieldset>
        </div>
        <button className="btn btn-primary w-fit" type="submit">
          {m.calculate}
        </button>
        {error ? <p role="alert">{error}</p> : null}
      </form>
      {result ? (
        <section className="card p-6">
          <p className="text-sm text-muted">
            {m.calculatedFor}: {calculatedFor}
          </p>
          <h2 className="mt-2 font-serif text-3xl text-indigo">
            {m.totalScore}: {result.total} / {result.max}
          </h2>
          <p className="mt-2 text-muted">
            {m.groom}: {RASHIS[result.groom.rashi]?.roman} · {lang === "ne" ? result.groom.nakshatraNe : result.groom.nakshatra}
            <br />
            {m.bride}: {RASHIS[result.bride.rashi]?.roman} · {lang === "ne" ? result.bride.nakshatraNe : result.bride.nakshatra}
          </p>
          <ul className="mt-4 grid gap-2">
            {result.parts.map((part) => (
              <li key={part.key}>
                {part.key}: {part.score} / {part.max}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
