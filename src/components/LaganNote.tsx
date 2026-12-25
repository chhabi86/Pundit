import Link from "next/link";
import { laganForMonth, monthBlockReason, type LaganKind } from "@/lib/jyotish/lagan";
import type { Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function digits(value: number, lang: Lang) {
  const text = String(value);
  return lang === "ne" ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
}

function LaganBlock({
  kind,
  lang,
  place,
  day,
  basePath,
}: {
  kind: LaganKind;
  lang: Lang;
  place: Place;
  day: string;
  basePath: string;
}) {
  const ne = lang === "ne";
  const result = laganForMonth(day, place, kind);
  const title = kind === "bibaha" ? (ne ? "विवाह लगन" : "Bibaha Lagan (विवाह लगन)") : ne ? "व्रतबन्ध लगन" : "Bratabandha Lagan (व्रतबन्ध लगन)";
  const block = monthBlockReason(day, kind);
  const combustion = result.reasonsNe.some((reason) => reason.includes("अस्त"));
  return (
    <div className="patro-lagan">
      <p className="font-semibold text-indigo">{title}</p>
      <p>
        {result.selected.ok
          ? ne
            ? "आज लगन छ"
            : "Auspicious lagan today"
          : ne
            ? `आज लगन छैन · ${result.selected.reasonNe}`
            : `No lagan today · ${result.selected.reasonEn}`}
      </p>
      {result.days.length ? (
        <p className="patro-lagan-dates">
          {ne ? "यस महिना: " : "This month: "}
          {result.days.map((item, index) => (
            <span key={item.ad}>
              {index ? ", " : ""}
              <Link href={`${basePath}?day=${item.ad}&open=1`}>{digits(item.bsDay, lang)}</Link>
            </span>
          ))}
        </p>
      ) : (
        <p>
          {ne ? "यो महिनामा लगन छैन" : "No lagan this month"}
          {block ? ` · ${ne ? block.ne : block.en}` : combustion ? (ne ? " · गुरु/शुक्र अस्त" : " · Jupiter or Venus combustion") : ""}
        </p>
      )}
    </div>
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
  return (
    <div className="patro-lagan-wrap">
      <LaganBlock kind="bibaha" lang={lang} place={place} day={day} basePath={basePath} />
      <LaganBlock kind="bratabandha" lang={lang} place={place} day={day} basePath={basePath} />
    </div>
  );
}
