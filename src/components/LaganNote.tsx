import Link from "next/link";
import { monthMuhurat, type CombustionEvent, type MuhuratRow } from "@/lib/jyotish/lagan";
import { NAKSHATRAS } from "@/lib/jyotish/constants";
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

function eventLine(event: CombustionEvent | undefined, lang: Lang, missingNe: string, missingEn: string) {
  if (!event) return lang === "ne" ? missingNe : missingEn;
  const month = lang === "ne" ? BS_MONTHS_NE[event.bsMonth - 1] : BS_MONTHS_EN[event.bsMonth - 1];
  return `${month} ${digits(event.bsDay, lang)} · ${digits(event.time, lang)}`;
}

function MuhuratList({
  rows,
  lang,
  basePath,
  emptyNe,
  emptyEn,
}: {
  rows: MuhuratRow[];
  lang: Lang;
  basePath: string;
  emptyNe: string;
  emptyEn: string;
}) {
  const ne = lang === "ne";
  if (!rows.length) return <p>{ne ? emptyNe : emptyEn}</p>;
  return (
    <ul className="patro-muhurat-list">
      {rows.map((row) => {
        const month = ne ? BS_MONTHS_NE[row.bsMonth - 1] : BS_MONTHS_EN[row.bsMonth - 1];
        return (
          <li key={`${row.ad}-${row.start}-${row.lagna}`}>
            <Link href={`${basePath}?day=${row.ad}&open=1`}>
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

export function LaganNote({
  lang,
  place,
  day,
  basePath,
}: {
  lang: Lang;
  place: Place;
  day: string;
  basePath: string;
}) {
  const ne = lang === "ne";
  const month = monthMuhurat(day, place);
  const bibaha = month.selectedBibaha;
  const bratabandha = month.selectedBratabandha;
  const monthName = ne ? BS_MONTHS_NE[month.bsMonth - 1] : BS_MONTHS_EN[month.bsMonth - 1];
  const guruAsta = month.guru.find((event) => event.kind === "asta");
  const guruUdaya = month.guru.find((event) => event.kind === "udaya");
  const shukraAsta = month.shukra.find((event) => event.kind === "asta");
  const shukraUdaya = month.shukra.find((event) => event.kind === "udaya");
  return (
    <div className="patro-lagan-wrap">
      <p className="patro-lagan-status">
        {ne ? "विवाह लगन" : "Bibaha Lagan"}: {bibaha.ok ? (ne ? "आज लगन छ" : "lagan today") : ne ? `आज लगन छैन · ${bibaha.reasonNe}` : `no lagan today · ${bibaha.reasonEn}`}
        {" · "}
        {ne ? "व्रतबन्ध लगन" : "Bratabandha Lagan"}: {bratabandha.ok ? (ne ? "आज लगन छ" : "lagan today") : ne ? `आज लगन छैन · ${bratabandha.reasonNe}` : `no lagan today · ${bratabandha.reasonEn}`}
      </p>
      <div className="patro-muhurat-grid">
        <section>
          <h3>{ne ? `समय शुद्धि — ${monthName} ${digits(month.bsYear, lang)}` : `Samaya Shuddhi — ${monthName} ${month.bsYear}`}</h3>
          <p>{ne ? "बृहस्पति अस्त" : "Jupiter setting"}: {eventLine(guruAsta, lang, "यस महिना छैन", "none this month")}</p>
          <p>{ne ? "बृहस्पति उदय" : "Jupiter rising"}: {eventLine(guruUdaya, lang, "यस महिना छैन", "none this month")}</p>
          <p>{ne ? "शुक्रास्त" : "Venus setting"}: {eventLine(shukraAsta, lang, "यस महिना छैन", "none this month")}</p>
          <p>{ne ? "शुक्रोदय" : "Venus rising"}: {eventLine(shukraUdaya, lang, "यस महिना छैन", "none this month")}</p>
          <p className="patro-muhurat-note">
            {ne
              ? `मुहूर्त-भास्कर। विस्तारित नियम: अधिक मास${month.adhika ? " यस महिना छ" : ""}, र गुरु/शुक्र अस्त, वृद्ध, बाल। व्रतबन्धमा कृष्ण द्वितीया र तृतीया मात्र, प्रयोगकर्ताको सेटिङ।`
              : `Muhurta-Bhaskar. Extended settings: Adhika Masa${month.adhika ? " is present this month" : ""}, and Guru/Shukra asta, vriddha, and bala. Bratabandha keeps Krishna Dwitiya and Tritiya only, the earlier user setting.`}
          </p>
        </section>
        <section>
          <h3>{ne ? `व्रतबन्धमुहूर्त — ${monthName}` : `Bratabandha Muhurat — ${monthName}`}</h3>
          <MuhuratList
            rows={month.bratabandha}
            lang={lang}
            basePath={basePath}
            emptyNe={`यस महिना व्रतबन्ध लगन छैन · ${month.bratabandhaEmptyNe}`}
            emptyEn={`No bratabandha lagan this month · ${month.bratabandhaEmptyEn}`}
          />
        </section>
        <section>
          <h3>{ne ? `विवाहमुहूर्त — ${monthName}` : `Bibaha Muhurat — ${monthName}`}</h3>
          <MuhuratList
            rows={month.bibaha}
            lang={lang}
            basePath={basePath}
            emptyNe={`यस महिना विवाह लगन छैन · ${month.bibahaEmptyNe}`}
            emptyEn={`No marriage lagan this month · ${month.bibahaEmptyEn}`}
          />
        </section>
      </div>
    </div>
  );
}
