"use client";

import { useMemo, useState } from "react";
import type { FestivalTiming } from "@/lib/jyotish/festival-timings";
import { hindiFestival } from "@/lib/jyotish/hindi-festivals";
import type { FestivalOccurrence } from "@/lib/jyotish/major-festivals";
import type { Lang } from "@/lib/site";

export type FestivalView = FestivalOccurrence & {
  dateLabel: string;
  monthLabel: string;
  monthId: string;
  timing: FestivalTiming;
};

function TimingDetails({ timing, lang }: { timing: FestivalTiming; lang: Lang }) {
  const ne = lang !== "en";
  return (
    <details className="festival-details">
      <summary>{lang === "hi" ? "पंचांग और साइत" : ne ? "पञ्चाङ्ग र साइत" : "Panchang and sait"}</summary>
      <p>{timing.sunrise}</p>
      <p>{ne ? "तिथि" : "Tithi"}: {timing.tithi}</p>
      <p>{ne ? "नक्षत्र" : "Nakshatra"}: {timing.nakshatra}</p>
      {timing.sankranti ? <p>{timing.sankranti}</p> : null}
      {timing.punya ? <p>{timing.punya}</p> : null}
      {timing.windows.map((window) => <p key={window}>{window}</p>)}
      {timing.note ? <p>{timing.note}</p> : null}
    </details>
  );
}

export function FestivalBoard({
  lang,
  rows,
  featured,
  placeLabel,
  yearLabel,
}: {
  lang: Lang;
  rows: FestivalView[];
  featured: FestivalView[];
  placeLabel: string;
  yearLabel: string;
}) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const nameOf = (row: FestivalView) => (hi ? hindiFestival(row.nameNe) : ne ? row.nameNe : row.nameEn);
  const ruleOf = (row: FestivalView) => (hi ? hindiFestival(row.ruleNe) : ne ? row.ruleNe : row.ruleEn);
  const [majorOnly, setMajorOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState("all");
  const months = useMemo(() => {
    const seen = new Map<string, string>();
    for (const row of rows) if (!seen.has(row.monthId)) seen.set(row.monthId, row.monthLabel);
    return [...seen.entries()];
  }, [rows]);
  const visible = rows.filter((row) => {
    if (majorOnly && !row.major) return false;
    if (month !== "all" && row.monthId !== month) return false;
    const haystack = `${row.nameEn} ${row.nameNe} ${row.dateLabel}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  return (
    <div className="festival-board event-list">
      <p className="festival-place">
        {hi ? "गणना स्थान" : ne ? "गणना गरिएको स्थान" : "Calculated for"} · <b>{placeLabel}</b> · {hi ? `वर्ष ${yearLabel}` : ne ? `वर्ष ${yearLabel}` : yearLabel}
      </p>
      <p className="festival-note">
        {hi
          ? "शुभ साइत चुने स्थान के स्थानीय सूर्योदय, सूर्यास्त, तिथि, नक्षत्र और लग्न से निकाला जाता है। यह नेपाल की सरकारी दशहरा और भाई दूज की मिनट साइत नहीं है; यहाँ स्थानीय अभिजित और विजय मुहूर्त दिखते हैं।"
          : ne
          ? "शुभ साइत छानिएको स्थानको स्थानीय सूर्योदय, सूर्यास्त, तिथि, नक्षत्र र लग्नबाट निकालिन्छ। नेपालका सरकारी दशैं र भाइटिकाको मिनेट साइत होइन; यहाँ स्थानीय अभिजित् र विजय मुहूर्त देखाइन्छ।"
          : "Auspicious windows are calculated from local sunrise, sunset, tithi, nakshatra, and lagna for the selected place. They are local Abhijit and Vijay windows, not the official Nepal Panchanga Nirnayak Committee minute for Dashain or Bhai Tika."}
      </p>
      {featured.length ? (
        <section className="festival-hero" aria-label={hi ? "मुख्य पर्व" : ne ? "प्रमुख चाडपर्व" : "Major Festivals"}>
          <h2>{hi ? "मुख्य पर्व" : ne ? "प्रमुख चाडपर्व" : "Major Festivals"}</h2>
          <div className="festival-hero-grid">
            {featured.map((row) => (
              <article key={`hero-${row.id}-${row.day}`} className="festival-hero-card">
                <span className="festival-badge">{hi ? "मुख्य" : ne ? "प्रमुख" : "Major"}</span>
                <h3>{nameOf(row)}</h3>
                <p>{row.dateLabel}</p>
                <p className="festival-rule">{ruleOf(row)}</p>
                <p className="festival-rule">{row.timing.tithiSpan}</p>
                {row.timing.sait ? <p className="festival-sait">{ne ? "शुभ साइत" : "Sait"} · {row.timing.sait}</p> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}
      <div className="festival-controls">
        <div className="festival-filters" role="group" aria-label={hi ? "पर्व छनाव" : ne ? "चाड छनोट" : "Festival filter"}>
          <button type="button" className="btn" aria-pressed={!majorOnly} onClick={() => setMajorOnly(false)}>
            {hi ? "सभी" : ne ? "सबै" : "All"}
          </button>
          <button type="button" className="btn" aria-pressed={majorOnly} onClick={() => setMajorOnly(true)}>
            {hi ? "केवल मुख्य" : ne ? "प्रमुख मात्र" : "Major Highlights"}
          </button>
        </div>
        <label>
          {hi ? "महीना" : ne ? "महिना" : "Month"}
          <select value={month} onChange={(event) => setMonth(event.target.value)}>
            <option value="all">{hi ? "सभी महीने" : ne ? "सबै महिना" : "All months"}</option>
            {months.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          {hi ? "खोज" : ne ? "खोज" : "Search"}
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={hi ? "पर्व का नाम" : ne ? "चाडको नाम" : "Festival name"} />
        </label>
      </div>
      <ol className="festival-list">
        {visible.map((row) => (
          <li key={`${row.id}-${row.day}`} className={row.major ? "festival-row is-major" : "festival-row"}>
            <div>
              <p className="festival-name">
                {nameOf(row)}
                {row.major ? <span className="festival-badge">{hi ? "मुख्य" : ne ? "प्रमुख" : "Major"}</span> : null}
              </p>
              <p className="festival-rule">{ruleOf(row)}</p>
              <p className="festival-rule">{row.timing.tithiSpan}</p>
              {row.timing.sait ? <p className="festival-sait">{ne ? "शुभ साइत" : "Sait"} · {row.timing.sait}</p> : null}
              <TimingDetails timing={row.timing} lang={lang} />
            </div>
            <p className="festival-date">{row.dateLabel}</p>
          </li>
        ))}
      </ol>
      {visible.length === 0 ? <p>{hi ? "इस छनाव में कोई पर्व नहीं मिला।" : ne ? "यो छनोटमा चाड भेटिएन।" : "No festivals match this filter."}</p> : null}
    </div>
  );
}
