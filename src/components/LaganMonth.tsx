import React from "react";
import Link from "next/link";
import { NAKSHATRAS } from "@/lib/jyotish/constants";
import { monthMuhurat, type MuhuratRow } from "@/lib/jyotish/lagan";
import { monthSait } from "@/lib/jyotish/jyotih-sara-sait";
import { BS_MONTHS_EN, BS_MONTHS_NE } from "@/lib/jyotish/sambat";
import type { Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const VARA_NE = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
const VARA_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const GRADE_NE = { shubham: "शुभम्", madhyam: "मध्यम्", kanishtham: "कनिष्ठम्" };
const GRADE_EN = { shubham: "Shubham", madhyam: "Madhyam", kanishtham: "Kanishtham" };
const PAKSHA_NE = { shukla: "शुक्ल", krishna: "कृष्ण" };
const PAKSHA_EN = { shukla: "Shukla", krishna: "Krishna" };

function digits(value: string | number, lang: Lang) {
  const text = String(value);
  return lang === "ne" ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
}

function MuhuratList({ rows, lang }: { rows: MuhuratRow[]; lang: Lang }) {
  const ne = lang === "ne";
  return (
    <ul className="patro-muhurat-list">
      {rows.map((row) => {
        const month = ne ? BS_MONTHS_NE[row.bsMonth - 1] : BS_MONTHS_EN[row.bsMonth - 1];
        return (
          <li key={`${row.ad}-${row.start}-${row.lagna}-${row.grade}`}>
            <Link href={`/patro?day=${row.ad}&open=1`}>
              {month} {digits(row.bsDay, lang)} ({row.gregorian})
            </Link>
            <span>{ne ? VARA_NE[row.vara] : VARA_EN[row.vara]}</span>
            <span>{digits(row.start, lang)}–{digits(row.end, lang)}</span>
            <span>{ne ? "ल." : "L."} {digits(row.lagna, lang)}</span>
            <span>{ne ? PAKSHA_NE[row.paksha] : PAKSHA_EN[row.paksha]} {digits(row.tithi, lang)}</span>
            <span>{ne ? NAKSHATRAS[row.nak]?.ne : NAKSHATRAS[row.nak]?.en}</span>
            <span>{ne ? GRADE_NE[row.grade] : GRADE_EN[row.grade]}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Section({ title, rows, lang }: { title: string; rows: MuhuratRow[]; lang: Lang }) {
  if (!rows.length) return null;
  return (
    <section>
      <h3>{title}</h3>
      <MuhuratList rows={rows} lang={lang} />
    </section>
  );
}

export function LaganMonth({ lang, place, day }: { lang: Lang; place: Place; day: string }) {
  const ne = lang === "ne";
  const month = monthMuhurat(day, place);
  const sait = monthSait(day, place);
  const monthName = ne ? BS_MONTHS_NE[month.bsMonth - 1] : BS_MONTHS_EN[month.bsMonth - 1];
  return (
    <div className="patro-muhurat-grid">
      <Section title={ne ? `व्रतबन्धमुहूर्त — ${monthName}` : `Bratabandha Muhurat — ${monthName}`} rows={month.bratabandha} lang={lang} />
      <Section title={ne ? `विवाहमुहूर्त — ${monthName}` : `Bibaha Muhurat — ${monthName}`} rows={month.bibaha} lang={lang} />
      <Section title={ne ? `गृहप्रवेश — ${monthName}` : `Griha Pravesh — ${monthName}`} rows={sait.griha} lang={lang} />
      <Section title={ne ? `पास्नी / अन्नप्राशन — ${monthName}` : `Pasni / Annaprashan — ${monthName}`} rows={sait.pasni} lang={lang} />
      <Section title={ne ? `चूडाकर्म / छेवर — ${monthName}` : `Chudakarma / Chhewar — ${monthName}`} rows={sait.chuda} lang={lang} />
    </div>
  );
}
