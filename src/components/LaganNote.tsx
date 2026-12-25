import Link from "next/link";
import { laganForDay, yearMuhurat, type CombustionEvent, type MuhuratRow } from "@/lib/jyotish/lagan";
import { BS_MONTHS_EN, BS_MONTHS_NE } from "@/lib/jyotish/sambat";
import type { Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const VARA_NE = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
const VARA_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const GRADE_NE = { shubham: "शुभम्", madhyam: "मध्यम्", kanishtham: "कनिष्ठम्" };
const GRADE_EN = { shubham: "Shubham", madhyam: "Madhyam", kanishtham: "Kanishtham" };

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
}: {
  rows: MuhuratRow[];
  lang: Lang;
  basePath: string;
}) {
  const ne = lang === "ne";
  if (!rows.length) return <p>{ne ? "यस वर्ष लगन छैन" : "No lagan this year"}</p>;
  return (
    <ul className="patro-muhurat-list">
      {rows.map((row) => {
        const month = ne ? BS_MONTHS_NE[row.bsMonth - 1] : BS_MONTHS_EN[row.bsMonth - 1];
        return (
          <li key={row.ad}>
            <Link href={`${basePath}?day=${row.ad}&open=1`}>
              {month} {digits(row.bsDay, lang)} ({row.gregorian})
            </Link>
            <span>{ne ? VARA_NE[row.vara] : VARA_EN[row.vara]}</span>
            <span>{ne ? "ल." : "L."} {digits(row.lagna, lang)}</span>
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
  const year = yearMuhurat(day, place);
  const bibaha = laganForDay(day, place, "bibaha");
  const bratabandha = laganForDay(day, place, "bratabandha");
  const guruAsta = year.guru.find((event) => event.kind === "asta");
  const guruUdaya = year.guru.find((event) => event.kind === "udaya");
  const shukraAsta = year.shukra.find((event) => event.kind === "asta");
  const shukraUdaya = year.shukra.find((event) => event.kind === "udaya");
  return (
    <div className="patro-lagan-wrap">
      <p className="patro-lagan-status">
        {ne ? "विवाह लगन" : "Bibaha Lagan"}: {bibaha.ok ? (ne ? "आज लगन छ" : "lagan today") : ne ? `आज लगन छैन · ${bibaha.reasonNe}` : `no lagan today · ${bibaha.reasonEn}`}
        {" · "}
        {ne ? "व्रतबन्ध लगन" : "Bratabandha Lagan"}: {bratabandha.ok ? (ne ? "आज लगन छ" : "lagan today") : ne ? `आज लगन छैन · ${bratabandha.reasonNe}` : `no lagan today · ${bratabandha.reasonEn}`}
      </p>
      <div className="patro-muhurat-grid">
        <section>
          <h3>{ne ? `समय शुद्धि — ${digits(year.bsYear, lang)} साल` : `Samaya Shuddhi — ${year.bsYear}`}</h3>
          <p>{ne ? "बृहस्पति अस्त" : "Jupiter setting"}: {eventLine(guruAsta, lang, "यस वर्ष छैन", "none this year")}</p>
          <p>{ne ? "बृहस्पति उदय" : "Jupiter rising"}: {eventLine(guruUdaya, lang, "यस वर्ष छैन", "none this year")}</p>
          <p>{ne ? "शुक्रास्त" : "Venus setting"}: {eventLine(shukraAsta, lang, "यस वर्ष छैन", "none this year")}</p>
          <p>{ne ? "शुक्रोदय" : "Venus rising"}: {eventLine(shukraUdaya, lang, "यस वर्ष छैन", "none this year")}</p>
          <p className="patro-muhurat-note">
            {ne
              ? `विशेष: चौमासा, अधिक मास${year.adhika ? "" : " यदि परे"}, गुरु अस्त र शुक्र अस्तमा विवाह तथा व्रतबन्ध हुँदैन।`
              : `Note: marriage and bratabandha are not held in Chaumasa, Adhika Masa${year.adhika ? " (present this year)" : ""}, or while Jupiter or Venus is combust.`}
          </p>
        </section>
        <section>
          <h3>{ne ? "व्रतबन्धमुहूर्त" : "Bratabandha Muhurat"}</h3>
          <MuhuratList rows={year.bratabandha} lang={lang} basePath={basePath} />
        </section>
        <section>
          <h3>{ne ? "विवाहमुहूर्त" : "Bibaha Muhurat"}</h3>
          <MuhuratList rows={year.bibaha} lang={lang} basePath={basePath} />
        </section>
      </div>
    </div>
  );
}
