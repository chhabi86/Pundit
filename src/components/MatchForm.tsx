"use client";

import React, { useState } from "react";
import { ApprovalBanner } from "@/components/ApprovalBanner";
import { BirthPlaceFields } from "@/components/BirthPlaceFields";
import { PremiumAccessForm } from "@/components/PremiumAccessForm";
import { messages } from "@/lib/i18n";
import type { PremiumFeature } from "@/lib/premium";
import { placeById, placeLabel } from "@/lib/places";
import type { Lang } from "@/lib/site";

type Person = {
  rashi: number;
  rashiEn: string;
  rashiNe: string;
  nakshatra: string;
  nakshatraNe: string;
  pada: number;
};

type Match = {
  total: number;
  rawTotal: number;
  max: number;
  verdict: "match" | "match_with_parihar" | "mismatch";
  verdictEn: string;
  verdictNe: string;
  explanationEn: string;
  explanationNe: string;
  remedyEn: string | null;
  remedyNe: string | null;
  detailLocked?: boolean;
  parts: {
    key: string;
    keyNe: string;
    score: number;
    raw: number;
    max: number;
    reasonEn: string;
    reasonNe: string;
    pariharEn: string | null;
    pariharNe: string | null;
  }[];
  groom: Person;
  bride: Person;
};

export function MatchForm({
  lang,
  placeId,
  defaultDate,
  defaultTime,
  premium = { gating: false, features: [], unlocked: false },
}: {
  lang: Lang;
  placeId: string;
  defaultDate: string;
  defaultTime: string;
  premium?: { gating: boolean; features: PremiumFeature[]; unlocked: boolean };
}) {
  const m = messages(lang);
  const [unlocked, setUnlocked] = useState(premium.unlocked);
  const [result, setResult] = useState<Match | null>(null);
  const [error, setError] = useState("");
  const [calculatedPlaces, setCalculatedPlaces] = useState<{ groom: string; bride: string } | null>(null);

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
    if (!response.ok || !payload || !payload.verdict) {
      setResult(null);
      setError(m.errorGeneric);
      return;
    }
    setCalculatedPlaces({
      groom: String(data.get("groom_place") ?? ""),
      bride: String(data.get("bride_place") ?? ""),
    });
    setResult(payload);
  }

  const ne = lang !== "en";

  return (
    <div className="grid gap-6">
      <form className="card grid gap-4 p-6" onSubmit={onSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <fieldset className="grid gap-3">
            <legend className="font-semibold text-indigo">{m.groom}</legend>
            <div className="field">
              <label htmlFor="groom_date">{m.birthDate}</label>
              <input id="groom_date" name="groom_date" type="date" required defaultValue={defaultDate} />
            </div>
            <div className="field">
              <label htmlFor="groom_time">{m.birthTime}</label>
              <input id="groom_time" name="groom_time" type="time" defaultValue={defaultTime} />
            </div>
            <BirthPlaceFields lang={lang} placeId={placeId} prefix="groom" />
          </fieldset>
          <fieldset className="grid gap-3">
            <legend className="font-semibold text-indigo">{m.bride}</legend>
            <div className="field">
              <label htmlFor="bride_date">{m.birthDate}</label>
              <input id="bride_date" name="bride_date" type="date" required defaultValue={defaultDate} />
            </div>
            <div className="field">
              <label htmlFor="bride_time">{m.birthTime}</label>
              <input id="bride_time" name="bride_time" type="time" defaultValue={defaultTime} />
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
            {m.calculatedFor}: {m.groom}: {placeLabel(placeById(calculatedPlaces?.groom ?? ""), lang)} · {m.bride}:{" "}
            {placeLabel(placeById(calculatedPlaces?.bride ?? ""), lang)}
          </p>
          <p className={`match-verdict match-verdict-${result.verdict}`}>
            {ne ? result.verdictNe : result.verdictEn}
          </p>
          <h2 className="mt-2 font-serif text-3xl text-indigo">
            {m.totalScore}: {result.total} / {result.max}
          </h2>
          <div className="match-score" aria-hidden="true">
            <span style={{ width: `${Math.max(0, Math.min(100, (result.total / result.max) * 100))}%` }} />
          </div>
          {result.detailLocked || (premium.gating && premium.features.includes("guna_detail") && !unlocked) ? (
            <div className="mt-4">
              <PremiumAccessForm lang={lang} reason={m.premiumMatchNeed} onUnlocked={() => { setUnlocked(true); window.location.reload(); }} />
            </div>
          ) : (
          <>
          <p className="mt-3 leading-7">{ne ? result.explanationNe : result.explanationEn}</p>
          {result.remedyEn ? (
            <p className="mt-3 leading-7">
              <strong>{m.remedy}: </strong>
              {ne ? result.remedyNe : result.remedyEn}
            </p>
          ) : null}
          <p className="mt-3 text-muted">
            {m.groom}: {ne ? result.groom.rashiNe : result.groom.rashiEn} · {ne ? result.groom.nakshatraNe : result.groom.nakshatra} · {ne ? "चरण" : "Pada"}{" "}
            {result.groom.pada}
            <br />
            {m.bride}: {ne ? result.bride.rashiNe : result.bride.rashiEn} · {ne ? result.bride.nakshatraNe : result.bride.nakshatra} · {ne ? "चरण" : "Pada"}{" "}
            {result.bride.pada}
          </p>
          <div className="match-table-wrap mt-4">
            <table className="match-table">
              <thead>
                <tr>
                  <th>{m.koota}</th>
                  <th>{m.points}</th>
                  <th>{ne ? "कारण" : "Reason"}</th>
                  <th>{m.cancellation}</th>
                </tr>
              </thead>
              <tbody>
                {result.parts.map((part) => (
                  <tr key={part.key}>
                    <td>{ne ? part.keyNe : part.key}</td>
                    <td>
                      {part.score} / {part.max}
                      {part.raw !== part.score ? ` (${part.raw})` : ""}
                    </td>
                    <td>{ne ? part.reasonNe : part.reasonEn}</td>
                    <td>{(ne ? part.pariharNe : part.pariharEn) || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
          )}
        </section>
      ) : null}
      {result ? <ApprovalBanner lang={lang} placement="results" /> : null}
    </div>
  );
}
