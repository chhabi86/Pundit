"use client";

import { useMemo, useState } from "react";
import type { FestivalOccurrence } from "@/lib/jyotish/major-festivals";
import type { Lang } from "@/lib/site";

export type FestivalView = FestivalOccurrence & {
  dateLabel: string;
  monthLabel: string;
  monthId: string;
};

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
  const ne = lang === "ne";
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
    <div className="festival-board">
      <p className="festival-place">
        {ne ? "गणना गरिएको स्थान" : "Calculated for"} · <b>{placeLabel}</b> · {ne ? `वर्ष ${yearLabel}` : yearLabel}
      </p>
      {featured.length ? (
        <section className="festival-hero" aria-label={ne ? "प्रमुख चाडपर्व" : "Major Festivals"}>
          <h2>{ne ? "प्रमुख चाडपर्व" : "Major Festivals"}</h2>
          <div className="festival-hero-grid">
            {featured.map((row) => (
              <article key={`hero-${row.id}-${row.day}`} className="festival-hero-card">
                <span className="festival-badge">{ne ? "प्रमुख" : "Major"}</span>
                <h3>{ne ? row.nameNe : row.nameEn}</h3>
                <p>{row.dateLabel}</p>
                <p className="festival-rule">{ne ? row.ruleNe : row.ruleEn}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
      <div className="festival-controls">
        <div className="festival-filters" role="group" aria-label={ne ? "चाड छनोट" : "Festival filter"}>
          <button type="button" className="btn" aria-pressed={!majorOnly} onClick={() => setMajorOnly(false)}>
            {ne ? "सबै" : "All"}
          </button>
          <button type="button" className="btn" aria-pressed={majorOnly} onClick={() => setMajorOnly(true)}>
            {ne ? "प्रमुख मात्र" : "Major Highlights"}
          </button>
        </div>
        <label>
          {ne ? "महिना" : "Month"}
          <select value={month} onChange={(event) => setMonth(event.target.value)}>
            <option value="all">{ne ? "सबै महिना" : "All months"}</option>
            {months.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          {ne ? "खोज" : "Search"}
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={ne ? "चाडको नाम" : "Festival name"} />
        </label>
      </div>
      <ol className="festival-list">
        {visible.map((row) => (
          <li key={`${row.id}-${row.day}`} className={row.major ? "festival-row is-major" : "festival-row"}>
            <div>
              <p className="festival-name">
                {ne ? row.nameNe : row.nameEn}
                {row.major ? <span className="festival-badge">{ne ? "प्रमुख" : "Major"}</span> : null}
              </p>
              <p className="festival-rule">{ne ? row.ruleNe : row.ruleEn}</p>
            </div>
            <p className="festival-date">{row.dateLabel}</p>
          </li>
        ))}
      </ol>
      {visible.length === 0 ? <p>{ne ? "यो छनोटमा चाड भेटिएन।" : "No festivals match this filter."}</p> : null}
    </div>
  );
}
