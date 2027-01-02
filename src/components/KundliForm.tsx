"use client";

import React, { useEffect, useRef, useState } from "react";
import { BirthPlaceFields } from "@/components/BirthPlaceFields";
import { writeKundliChatBirth } from "@/lib/kundli-chat-handoff";
import { ChinaScroll } from "@/components/ChinaScroll";
import { KundliDashaGochar } from "@/components/KundliDashaGochar";
import { KundliReport } from "@/components/KundliReport";
import { PremiumAccessForm } from "@/components/PremiumAccessForm";
import { messages } from "@/lib/i18n";
import type { PremiumFeature } from "@/lib/premium";
import { nowInZone } from "@/lib/localtime";
import { birthPlaceLabel, birthPlaceZone } from "@/lib/birth-place-client";
import { GRAHA_EN, GRAHA_NE } from "@/lib/jyotish/constants";
import { adToBs, formatBs } from "@/lib/jyotish/sambat";
import type { Lang } from "@/lib/site";

function neDigits(value: string | number, ne: boolean) {
  const text = String(value);
  return ne ? text.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : text;
}

type China = NonNullable<Parameters<typeof ChinaScroll>[0]["china"]>;

type Chart = {
  ayanamsa: number;
  lagnaDegree: number;
  exactLagna: number;
  lagnaBoundary: {
    fromRoman: string;
    toRoman: string;
    fromNe: string;
    toNe: string;
    bookLocal: string;
    exactLocal: string;
  } | null;
  lagnaTable: {
    rashi: number;
    roman: string;
    ne: string;
    startLocal: string;
    endLocal: string;
    startGhadi: number;
    startPala: number;
    endGhadi: number;
    endPala: number;
    birth: boolean;
  }[];
  lagnaWorking: {
    night: boolean;
    sunriseLocal: string;
    sunsetLocal: string;
    ishtaStartLocal: string;
    ishtaGhadi: number;
    ishtaPalaPart: number;
    sayanaSun: number;
    bhogyamsha: number;
    bhogyaPala: number;
    steps: { roman: string; ne: string; udayaPala: number; subtracted: boolean }[];
    remainderPala: number;
    sayanaLagna: number;
    ayanamsa: number;
    lagna: number;
    exactLagna: number;
  } | null;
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
    currentPratyantar: { lord: string; start: string; end: string };
    timeline: { lord: string; start: string; end: string; antardashas: { lord: string; start: string; end: string }[] }[];
  };
  gochar: {
    asOf: string;
    grahas: { id: string; sign: string; signNe: string; degree: number; houseFromLagna: number; houseFromMoon: number; retrograde: boolean }[];
    sadeSati: "rising" | "peak" | "setting" | null;
    dhaiya: boolean;
  };
  saral: Parameters<typeof KundliReport>[0]["report"] | null;
  china: China | null;
};

function grahaName(id: string, lang: Lang): string {
  return (lang === "en" ? GRAHA_EN[id] : GRAHA_NE[id]) ?? id;
}

function summaryDate(day: string, lang: Lang) {
  if (lang !== "ne") return neDigits(day, lang !== "en");
  try {
    return formatBs(adToBs(day), "ne");
  } catch {
    return `${neDigits(day, true)} ईस्वी`;
  }
}

export function KundliForm({
  lang,
  placeId,
  sampleChina,
  defaultDate,
  defaultTime,
  premium = { gating: false, features: [], unlocked: false, signedPrint: false },
}: {
  lang: Lang;
  placeId: string;
  sampleChina: China | null;
  defaultDate: string;
  defaultTime: string;
  premium?: { gating: boolean; features: PremiumFeature[]; unlocked: boolean; signedPrint: boolean };
}) {
  const m = messages(lang);
  const ne = lang !== "en";
  const [unlocked, setUnlocked] = useState(premium.unlocked);
  const [gate, setGate] = useState<"print" | "detail" | null>(null);
  const detailLocked = premium.gating && premium.features.includes("kundli_detail") && !unlocked;
  const printLocked =
    premium.gating &&
    !unlocked &&
    (premium.features.includes("page_print") || premium.features.includes("cheena_print") || premium.features.includes("kundli_print"));
  const signedPrint = premium.gating && unlocked;
  const [chart, setChart] = useState<(Chart & { calculatedFor?: string | null }) | null>(null);
  const [error, setError] = useState("");
  const [calculatedFor, setCalculatedFor] = useState("");
  const [names, setNames] = useState({ child: "", father: "", mother: "" });
  const [view, setView] = useState<"cheena" | "report">("cheena");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(defaultTime);
  const [birthPlaceId, setBirthPlaceId] = useState(placeId);
  const [forNow, setForNow] = useState(true);
  const [loading, setLoading] = useState(true);
  const edited = useRef(false);
  const requestId = useRef(0);
  const gateRef = useRef<HTMLDivElement>(null);

  async function calculate(nextDate: string, nextTime: string, nextPlaceId: string, nextNames = names, rememberForChat = false) {
    const id = ++requestId.current;
    setError("");
    setLoading(true);
    setNames(nextNames);
    const response = await fetch("/api/kundli", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        date: nextDate,
        time: nextTime,
        placeId: nextPlaceId,
      }),
    });
    const payload = (await response.json().catch(() => null)) as (Chart & { calculatedFor?: string | null }) | null;
    if (id !== requestId.current) return;
    setCalculatedFor(await birthPlaceLabel(nextPlaceId, lang));
    setLoading(false);
    if (!response.ok || !payload || !payload.lagnaRashi) {
      setChart(null);
      setError(m.errorGeneric);
      return;
    }
    setView("cheena");
    setChart(payload);
    if (rememberForChat) writeKundliChatBirth({ date: nextDate, time: nextTime, placeId: nextPlaceId });
  }

  useEffect(() => {
    void calculate(defaultDate, defaultTime, placeId, { child: "", father: "", mother: "" });
    // The opening chart uses the server's current time for the selected place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setForNow(false);
    await calculate(String(data.get("date") ?? ""), String(data.get("time") ?? ""), String(data.get("birth_place") ?? ""), {
      child: String(data.get("child_name") ?? ""),
      father: String(data.get("father_name") ?? ""),
      mother: String(data.get("mother_name") ?? ""),
    }, true);
  }

  function followPlace(nextPlaceId: string) {
    setBirthPlaceId(nextPlaceId);
    if (edited.current) return;
    void birthPlaceZone(nextPlaceId).then((timeZone) => {
      const next = nowInZone(timeZone);
      setDate(next.date);
      setTime(next.time);
      setForNow(true);
      void calculate(next.date, next.time, nextPlaceId, { child: "", father: "", mother: "" });
    });
  }

  function revealGate() {
    window.setTimeout(() => gateRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  }

  function printCheena() {
    if (printLocked) {
      setGate("print");
      revealGate();
      return;
    }
    setView("cheena");
    window.setTimeout(() => window.print(), 40);
  }

  function openReport() {
    if (detailLocked) {
      setGate("detail");
      setView("report");
      revealGate();
      return;
    }
    setView("report");
  }

  useEffect(() => {
    if (!gate) return;
    gateRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [gate]);

  return (
    <div className="kundli-stack grid min-w-0 max-w-full gap-6">
      <form className="card grid gap-4 p-6" onSubmit={onSubmit}>
        <p className="hint">{m.placeHint}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="field">
            <label htmlFor="date">{m.birthDate}</label>
            <input id="date" name="date" type="date" required value={date} onChange={(event) => { edited.current = true; setDate(event.target.value); }} />
          </div>
          <div className="field">
            <label htmlFor="time">{m.birthTime}</label>
            <input id="time" name="time" type="time" required value={time} onChange={(event) => { edited.current = true; setTime(event.target.value); }} />
          </div>
        </div>
        <BirthPlaceFields key={placeId} lang={lang} placeId={birthPlaceId} prefix="birth" onPlaceChange={followPlace} />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="field">
            <label htmlFor="child_name">{ne ? "नाम (वैकल्पिक)" : "Name (optional)"}</label>
            <input id="child_name" name="child_name" type="text" autoComplete="name" onChange={() => { edited.current = true; }} />
          </div>
          <div className="field">
            <label htmlFor="father_name">{ne ? "पिताको नाम (वैकल्पिक)" : "Father's name (optional)"}</label>
            <input id="father_name" name="father_name" type="text" onChange={() => { edited.current = true; }} />
          </div>
          <div className="field">
            <label htmlFor="mother_name">{ne ? "माताको नाम (वैकल्पिक)" : "Mother's name (optional)"}</label>
            <input id="mother_name" name="mother_name" type="text" onChange={() => { edited.current = true; }} />
          </div>
        </div>
        <button className="btn btn-primary w-fit" type="submit">
          {m.calculate}
        </button>
        {error ? <p role="alert">{error}</p> : null}
        {forNow ? <p className="hint">{ne ? "अहिलेको मिति र समयको कुण्डली देखाइएको छ।" : "Showing the kundli for the current date and time."}</p> : null}
        {loading && !chart ? <p className="hint">{ne ? "कुण्डली बन्दैछ…" : "Calculating the kundli…"}</p> : null}
      </form>

      {!chart && !loading && sampleChina ? (
        <details className="card p-4" open>
          <summary className="cursor-pointer font-serif text-2xl text-indigo">
            {ne ? "परम्परागत नेपाली चिनाको नमुना" : "Sample Traditional Nepali Cheena Layout"}
          </summary>
          <p className="mt-2 text-sm text-muted">
            {ne
              ? "यो नमुना हो। गणनापछि तपाईंको कुण्डली यही परम्परागत चिना ढाँचामा हेर्न र छाप्न सकिन्छ।"
              : "This is a sample layout. After calculation, the generated kundli can be viewed and printed in this traditional Cheena format."}
          </p>
          <div className="mt-4">
            <ChinaScroll china={sampleChina} childName="" fatherName="" motherName="" lang={lang} sample />
          </div>
        </details>
      ) : null}

      {chart?.lagnaBoundary ? (
        <p className="card p-4 text-sm leading-6">
          {ne
            ? `लग्न राशि सीमा नजिक छ। ${chart.lagnaBoundary.fromNe} बाट ${chart.lagnaBoundary.toNe} मा ज्योतिःसार विधिले ${chart.lagnaBoundary.bookLocal} मा, र खगोलीय लग्नले ${chart.lagnaBoundary.exactLocal} मा बदलिन्छ। जन्म समय ठ्याक्कै हुनुपर्छ।`
            : `This lagna is near a rashi boundary. It changes from ${chart.lagnaBoundary.fromRoman} to ${chart.lagnaBoundary.toRoman} at ${chart.lagnaBoundary.bookLocal} by the Jyotih Sara method, and at ${chart.lagnaBoundary.exactLocal} by the astronomical ascendant. The birth time must be exact.`}
        </p>
      ) : null}

      {chart?.lagnaTable?.length && !detailLocked ? (
        <details className="card p-4">
          <summary className="cursor-pointer font-serif text-2xl text-indigo">{ne ? "लग्न सारिणी" : "Lagna table"}</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="py-2">{ne ? "लग्न" : "Lagna"}</th>
                  <th>{ne ? "सुरु" : "Start"}</th>
                  <th>{ne ? "अन्त्य" : "End"}</th>
                </tr>
              </thead>
              <tbody>
                {chart.lagnaTable.map((row) => (
                  <tr key={`${row.rashi}-${row.startLocal}`} className={`border-b border-line/70 ${row.birth ? "bg-[#f3e6d4] font-semibold" : ""}`}>
                    <td className="py-2">{ne ? row.ne : row.roman}</td>
                    <td>{neDigits(row.startLocal, ne)}{ne ? ` · ${neDigits(row.startGhadi, ne)} घडी ${neDigits(String(row.startPala).padStart(2, "0"), ne)} पला` : ""}</td>
                    <td>{neDigits(row.endLocal, ne)}{ne ? ` · ${neDigits(row.endGhadi, ne)} घडी ${neDigits(String(row.endPala).padStart(2, "0"), ne)} पला` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : null}

      {chart?.lagnaWorking && !detailLocked ? (
        <details className="card p-4">
          <summary className="cursor-pointer font-serif text-2xl text-indigo">
            {ne ? "ज्योतिःसार लग्न साधन" : "Jyotih Sara lagna working"}
          </summary>
          <div className="mt-3 grid gap-1 text-sm leading-6">
            <p>{ne ? "सूर्योदय" : "Sunrise"}: {neDigits(chart.lagnaWorking.sunriseLocal, ne)} · {ne ? "सूर्यास्त" : "Sunset"}: {neDigits(chart.lagnaWorking.sunsetLocal, ne)}</p>
            <p>{ne ? "इष्टकाल" : "Ishtakala"}: {neDigits(chart.lagnaWorking.ishtaGhadi, ne)} {ne ? "घडी" : "ghadi"} {neDigits(chart.lagnaWorking.ishtaPalaPart.toFixed(1), ne)} {ne ? "पला" : "pala"} · {chart.lagnaWorking.night ? (ne ? "सूर्यास्तदेखि" : "from sunset") : (ne ? "सूर्योदयदेखि" : "from sunrise")} {neDigits(chart.lagnaWorking.ishtaStartLocal, ne)}</p>
            <p>{ne ? "सायन सूर्य" : "Sayana Sun"}: {neDigits(chart.lagnaWorking.sayanaSun.toFixed(4), ne)}° · {ne ? "भोग्यांश" : "Bhogyamsha"}: {neDigits(chart.lagnaWorking.bhogyamsha.toFixed(4), ne)}° · {ne ? "भोग्य पला" : "Bhogya pala"}: {neDigits(chart.lagnaWorking.bhogyaPala.toFixed(2), ne)}</p>
            <ul className="grid gap-1">
              {chart.lagnaWorking.steps.map((step, index) => (
                <li key={`${step.roman}-${index}`}>
                  {ne ? step.ne : step.roman}: {neDigits(step.udayaPala.toFixed(2), ne)} {ne ? "पला" : "pala"} · {step.subtracted ? (ne ? "घटाइयो" : "subtracted") : (ne ? "अशुद्ध" : "does not fit")}
                </li>
              ))}
            </ul>
            <p>{ne ? "शेष पला" : "Remainder pala"}: {neDigits(chart.lagnaWorking.remainderPala.toFixed(2), ne)}</p>
            <p>{ne ? "सायन लग्न" : "Sayana lagna"}: {neDigits(chart.lagnaWorking.sayanaLagna.toFixed(4), ne)}°</p>
            <p>{ne ? "अयनांश" : "Ayanamsa"}: {neDigits(chart.lagnaWorking.ayanamsa.toFixed(4), ne)}°</p>
            <p>{ne ? "निरयण लग्न" : "Nirayana lagna"}: {neDigits(chart.lagnaWorking.lagna.toFixed(4), ne)}°</p>
            <p className="text-muted">{ne ? "खगोलीय लग्न" : "Astronomical ascendant"}: {neDigits(chart.exactLagna.toFixed(4), ne)}°</p>
          </div>
        </details>
      ) : null}

      {chart?.china ? (
        <div className="china-live grid min-w-0 max-w-full gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="china-tabs" role="group" aria-label={ne ? "कुण्डली दृश्य" : "Kundli view"}>
              <button className="btn" type="button" aria-pressed={view === "cheena"} onClick={() => setView("cheena")}>
                {ne ? "परम्परागत चिना" : "Traditional Cheena"}
              </button>
              <button className="btn" type="button" aria-pressed={view === "report"} onClick={openReport}>
                {ne ? "कुण्डली विवरण" : "Kundli report"}
              </button>
            </div>
            <button className="btn btn-primary" type="button" onClick={printCheena}>
              {ne ? "छाप्नुहोस् / PDF" : "Print / Save PDF"}
            </button>
          </div>
          <div className={view === "cheena" ? "min-w-0 max-w-full" : "china-live-hidden"} aria-hidden={view !== "cheena"} inert={view !== "cheena" ? true : undefined}>
            <ChinaScroll
              china={chart.china}
              childName={names.child}
              fatherName={names.father}
              motherName={names.mother}
              lang={lang}
              printId="china-scroll"
              signed={signedPrint}
            />
          </div>
        </div>
      ) : null}

      {gate ? (
        <div ref={gateRef}>
          <PremiumAccessForm
            lang={lang}
            reason={gate === "print" ? m.premiumPrintNeed : m.premiumDetailNeed}
            onUnlocked={() => {
              setUnlocked(true);
              setGate(null);
              window.location.reload();
            }}
          />
        </div>
      ) : null}

      {chart && view === "report" && !detailLocked ? (
        <section className="card p-6">
          <p className="text-sm text-muted">
            {m.calculatedFor}: {calculatedFor || chart.calculatedFor}
          </p>
          <h2 className="mt-2 font-serif text-3xl text-indigo">
            {m.lagna}: {lang === "en" ? `${chart.lagnaRashi.roman} · ${chart.lagnaRashi.en}` : chart.lagnaRashi.ne} {neDigits(chart.lagnaDegree.toFixed(2), ne)}°
          </h2>
          <p className="mt-1 text-sm text-muted">{ne ? "खगोलीय लग्न" : "Astronomical ascendant"}: {neDigits(chart.exactLagna.toFixed(2), ne)}°</p>
          {chart.lagnaBoundary ? (
            <p className="mt-2 text-sm leading-6">
              {ne
                ? `लग्न राशि सीमा नजिक छ। ${chart.lagnaBoundary.fromNe} बाट ${chart.lagnaBoundary.toNe} मा ज्योतिःसार विधिले ${neDigits(chart.lagnaBoundary.bookLocal, true)} मा बदलिन्छ। जन्म समय ठ्याक्कै हुनुपर्छ।`
                : `This lagna is near a rashi boundary. It changes from ${chart.lagnaBoundary.fromRoman} to ${chart.lagnaBoundary.toRoman} at ${chart.lagnaBoundary.bookLocal}. The birth time must be exact.`}
            </p>
          ) : null}
          <p className="mt-2 text-muted">
            {m.ayanamsa}: {neDigits(chart.ayanamsa.toFixed(4), ne)}° · {m.nakshatra}:{" "}
            {lang === "en" ? chart.moonNakshatra.en : chart.moonNakshatra.ne}, {m.pada} {neDigits(chart.moonPada, ne)} · {m.namakshar}:{" "}
            {chart.saral ? chart.saral.syllable : lang === "en" ? chart.moonSyllable : chart.moonSyllableNe}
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
                      {lang === "en" ? graha.rashiRoman : graha.rashiNe}
                    </td>
                    <td>{neDigits(graha.degree.toFixed(2), ne)}°</td>
                    <td>
                      {neDigits(graha.house, ne)}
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
            {neDigits(chart.dasha.balanceYears.toFixed(2), ne)}.
            <br />
            {m.currentMahadasha}: {grahaName(chart.dasha.currentMahadasha.lord, lang)},{" "}
            {summaryDate(chart.dasha.currentMahadasha.start, lang)} – {summaryDate(chart.dasha.currentMahadasha.end, lang)}.
            <br />
            {m.currentAntardasha}: {grahaName(chart.dasha.currentAntardasha.lord, lang)},{" "}
            {summaryDate(chart.dasha.currentAntardasha.start, lang)} – {summaryDate(chart.dasha.currentAntardasha.end, lang)}.
          </p>
          <KundliDashaGochar
            timeline={chart.dasha.timeline}
            currentMahadasha={chart.dasha.currentMahadasha}
            currentAntardasha={chart.dasha.currentAntardasha}
            currentPratyantar={chart.dasha.currentPratyantar}
            gochar={chart.gochar}
            lang={lang}
          />
        </section>
      ) : null}
      {chart?.saral && view === "report" && !detailLocked ? <KundliReport report={chart.saral} lang={lang} /> : null}
    </div>
  );
}
