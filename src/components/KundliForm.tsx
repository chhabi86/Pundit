"use client";

import { useState } from "react";
import { messages } from "@/lib/i18n";
import { GRAHA_EN, GRAHA_NE } from "@/lib/jyotish/constants";
import type { Lang } from "@/lib/site";

type Chart = {
  ayanamsa: number;
  lagnaDegree: number;
  lagnaRashi: { roman: string; ne: string; en: string };
  moonNakshatra: { en: string; ne: string };
  moonPada: number;
  moonSyllable: string;
  moonSyllableNe: string;
  positions: {
    id: string;
    nameEn: string;
    rashiRoman: string;
    rashiNe: string;
    degree: number;
    house: number;
    retrograde: boolean;
  }[];
  dasha: {
    birthLord: string;
    balanceYears: number;
    currentMahadasha: { lord: string; start: string; end: string };
    currentAntardasha: { lord: string; start: string; end: string };
  };
};

function grahaName(id: string, lang: Lang): string {
  return (lang === "ne" ? GRAHA_NE[id] : GRAHA_EN[id]) ?? id;
}

export function KundliForm({
  lang,
  latitude,
  longitude,
  utcOffsetMinutes,
}: {
  lang: Lang;
  latitude: number;
  longitude: number;
  utcOffsetMinutes: number;
}) {
  const m = messages(lang);
  const [chart, setChart] = useState<Chart | null>(null);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/kundli", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        date: data.get("date"),
        time: data.get("time"),
        latitude: data.get("latitude"),
        longitude: data.get("longitude"),
        utcOffsetMinutes: data.get("utcOffsetMinutes"),
      }),
    });
    const payload = (await response.json().catch(() => null)) as Chart | null;
    if (!response.ok || !payload || !payload.lagnaRashi) {
      setChart(null);
      setError(m.errorGeneric);
      return;
    }
    setChart(payload);
  }

  return (
    <div className="grid gap-6">
      <form className="card grid gap-4 p-6" onSubmit={onSubmit}>
        <p className="hint">{m.placeHint}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="field">
            <label htmlFor="date">{m.birthDate}</label>
            <input id="date" name="date" type="date" required />
          </div>
          <div className="field">
            <label htmlFor="time">{m.birthTime}</label>
            <input id="time" name="time" type="time" required defaultValue="12:00" />
          </div>
          <div className="field">
            <label htmlFor="latitude">{m.latitude}</label>
            <input id="latitude" name="latitude" type="number" step="0.0001" required defaultValue={latitude} />
          </div>
          <div className="field">
            <label htmlFor="longitude">{m.longitude}</label>
            <input id="longitude" name="longitude" type="number" step="0.0001" required defaultValue={longitude} />
          </div>
        </div>
        <div className="field max-w-xs">
          <label htmlFor="utcOffsetMinutes">{m.utcOffset}</label>
          <input id="utcOffsetMinutes" name="utcOffsetMinutes" type="number" required defaultValue={utcOffsetMinutes} />
        </div>
        <button className="btn btn-primary w-fit" type="submit">
          {m.calculate}
        </button>
        {error ? <p role="alert">{error}</p> : null}
      </form>

      {chart ? (
        <section className="card p-6">
          <h2 className="font-serif text-3xl text-indigo">
            {m.lagna}: {lang === "ne" ? chart.lagnaRashi.ne : `${chart.lagnaRashi.roman} · ${chart.lagnaRashi.en}`} {chart.lagnaDegree.toFixed(2)}°
          </h2>
          <p className="mt-2 text-muted">
            {m.ayanamsa}: {chart.ayanamsa.toFixed(4)}° · {m.nakshatra}:{" "}
            {lang === "ne" ? chart.moonNakshatra.ne : chart.moonNakshatra.en}, {m.pada} {chart.moonPada} · {m.namakshar}:{" "}
            {lang === "ne" ? chart.moonSyllableNe : chart.moonSyllable}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="py-2">{m.graha}</th>
                  <th>{m.rashi}</th>
                  <th>{m.degree}</th>
                  <th>{m.house}</th>
                </tr>
              </thead>
              <tbody>
                {chart.positions.map((graha) => (
                  <tr key={graha.id} className="border-b border-line/70">
                    <td className="py-2">{grahaName(graha.id, lang)}</td>
                    <td>
                      {lang === "ne" ? graha.rashiNe : graha.rashiRoman}
                    </td>
                    <td>{graha.degree.toFixed(2)}°</td>
                    <td>
                      {graha.house}
                      {graha.retrograde ? ` · ${m.retrograde}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="mt-6 font-serif text-2xl text-indigo">{m.dashaTitle}</h3>
          <p className="mt-2 leading-7">
            {m.birthDasha}: {grahaName(chart.dasha.birthLord, lang)}, {m.balanceYears}{" "}
            {chart.dasha.balanceYears.toFixed(2)}.
            <br />
            {m.currentMahadasha}: {grahaName(chart.dasha.currentMahadasha.lord, lang)},{" "}
            {chart.dasha.currentMahadasha.start} – {chart.dasha.currentMahadasha.end}.
            <br />
            {m.currentAntardasha}: {grahaName(chart.dasha.currentAntardasha.lord, lang)},{" "}
            {chart.dasha.currentAntardasha.start} – {chart.dasha.currentAntardasha.end}.
          </p>
        </section>
      ) : null}
    </div>
  );
}
