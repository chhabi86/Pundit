import React from "react";
import Link from "next/link";
import { NAKSHATRAS, VARA_HI } from "@/lib/jyotish/constants";
import { bestMuhuratPerDay, monthMuhurat, type MuhuratRow } from "@/lib/jyotish/lagan";
import { monthSait, type SaitKind } from "@/lib/jyotish/jyotih-sara-sait";
import {
  missingLaganMessage,
  riteRows,
  upcomingRiteRows,
} from "@/lib/lagan-filter";
import type { LaganRite } from "@/lib/lagan-rites";
import {
  birthChart,
  guruBala,
  personalBibahaFail,
  personalBratabandhaFail,
  personalChudaFail,
  personalGrihaFail,
  personalPasniFail,
  suryaBala,
  windowInstant,
  type PersonalInput,
} from "@/lib/jyotish/personal-sait";
import { BS_MONTHS_HI, BS_MONTHS_NE } from "@/lib/jyotish/sambat";
import { formatGregorian, gregorianMonthName } from "@/lib/patro-day";
import type { Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const VARA_NE = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
const VARA_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const GRADE_NE = { shubham: "शुभम्", madhyam: "मध्यम्", kanishtham: "कनिष्ठम्" };
const GRADE_EN = { shubham: "Shubham", madhyam: "Madhyam", kanishtham: "Kanishtham" };
const PAKSHA_NE = { shukla: "शुक्ल", krishna: "कृष्ण" };
const PAKSHA_EN = { shukla: "Shukla", krishna: "Krishna" };

function digits(value: string | number, lang: Lang) {
  const text = String(value);
  return lang === "en" ? text : text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

function MuhuratList({ rows, lang }: { rows: MuhuratRow[]; lang: Lang }) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  return (
    <ul className="patro-muhurat-list">
      {rows.map((row) => {
        return (
          <li key={`${row.ad}-${row.start}-${row.lagna}-${row.grade}`}>
            <Link href={`/patro?day=${row.ad}`}>
              {ne ? `${hi ? BS_MONTHS_HI[row.bsMonth - 1] : BS_MONTHS_NE[row.bsMonth - 1]} ${digits(row.bsDay, lang)} (${digits(row.gregorian, lang)})` : formatGregorian(row.ad)}
            </Link>
            <span>{hi ? VARA_HI[row.vara] : ne ? VARA_NE[row.vara] : VARA_EN[row.vara]}</span>
            <span>{digits(row.start, lang)}–{digits(row.end, lang)}</span>
            <span>{ne ? "ल." : "L."} {digits(row.lagna, lang)}</span>
            <span>{ne ? PAKSHA_NE[row.paksha] : PAKSHA_EN[row.paksha]} {digits(row.tithi, lang)}</span>
            <span>{ne ? NAKSHATRAS[row.nak]?.ne : NAKSHATRAS[row.nak]?.en}</span>
            <span className={`grade-pill grade-${row.grade}`}>{ne ? GRADE_NE[row.grade] : GRADE_EN[row.grade]}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Section({ title, rows, lang, note, empty, tone }: { title: string; rows: MuhuratRow[]; lang: Lang; note?: string; empty?: string; tone: string }) {
  if (!rows.length && !empty) return null;
  return (
    <section id={`lagan-${tone}`} className={`muhurta-${tone}`}>
      <h3>{title}</h3>
      {note ? <p className="patro-muhurat-note">{note}</p> : null}
      {rows.length ? <MuhuratList rows={rows} lang={lang} /> : <p className="patro-muhurat-note">{empty}</p>}
    </section>
  );
}

function midpoint(row: MuhuratRow, place: Place) {
  const startAt = Date.parse(row.startAt);
  const endAt = Date.parse(row.endAt);
  if (Number.isFinite(startAt) && Number.isFinite(endAt)) return new Date((startAt + endAt) / 2);
  const start = windowInstant(row.ad, row.start, place.timeZone);
  let endDay = row.ad;
  if (row.end < row.start) {
    const next = new Date(`${row.ad}T12:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    endDay = next.toISOString().slice(0, 10);
  }
  const end = windowInstant(endDay, row.end, place.timeZone);
  return new Date((start.getTime() + end.getTime()) / 2);
}

function keepSait(rows: MuhuratRow[], place: Place, kind: SaitKind, personal: PersonalInput) {
  return rows.filter((row) => {
    const time = midpoint(row, place);
    const lagna = row.lagna - 1;
    if (kind === "pasni" && personal.pasni) {
      const chart = birthChart(personal.pasni);
      return chart ? !personalPasniFail(chart, personal.pasni.date, personal.pasni.sex, row.ad, time, lagna, row.nak) : false;
    }
    if (kind === "chuda" && personal.chuda) {
      const chart = birthChart(personal.chuda);
      return chart ? !personalChudaFail(personal.chuda, chart, row.ad, time, lagna, row.nak) : false;
    }
    if (kind === "griha" && personal.griha) {
      const chart = personal.griha.owner ? birthChart(personal.griha.owner) : null;
      return !personalGrihaFail(personal.griha.door, chart, time, lagna, row.nak, row.tithi);
    }
    return true;
  });
}

function keepLagan(rows: MuhuratRow[], place: Place, kind: "bratabandha" | "bibaha", personal: PersonalInput) {
  return rows.flatMap((row) => {
    const time = midpoint(row, place);
    if (kind === "bratabandha" && personal.bratabandha) {
      const chart = birthChart(personal.bratabandha);
      if (!chart || personalBratabandhaFail(chart, time, row.nak)) return [];
      const puja = guruBala(chart.moonRashi, time) === "puja" || suryaBala(chart.moonRashi, time) === "puja";
      return [{ ...row, grade: puja ? "madhyam" : row.grade }];
    }
    if (kind === "bibaha" && personal.bibaha) {
      const bride = personal.bibaha.bride ? birthChart(personal.bibaha.bride) : null;
      const groom = personal.bibaha.groom ? birthChart(personal.bibaha.groom) : null;
      if (personalBibahaFail(bride, groom, personal.bibaha.brideFirst, personal.bibaha.groomFirst, row.ad, time, row.nak, row.tithi)) return [];
      const puja = (bride && guruBala(bride.moonRashi, time) === "puja") || (groom && suryaBala(groom.moonRashi, time) === "puja");
      return [{ ...row, grade: puja ? "madhyam" : row.grade }];
    }
    return [row];
  });
}

export function LaganMonth({ lang, place, day, personal = {}, invalidPersonal = false, rite = "all", selectedDate = "" }: { lang: Lang; place: Place; day: string; personal?: PersonalInput; invalidPersonal?: boolean; rite?: LaganRite | "all"; selectedDate?: string }) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const calendar = ne ? "bs" : "ad";
  const month = monthMuhurat(day, place, calendar);
  const sait = monthSait(day, place, { grihaHouse: personal.griha?.house === "old" ? "old" : "new", calendar });
  const monthName = hi ? BS_MONTHS_HI[month.bsMonth - 1] : ne ? BS_MONTHS_NE[month.bsMonth - 1] : gregorianMonthName(day);
  const personalized = hi ? "ये तिथियाँ दिए गए विवरण के अनुसार व्यक्तिगत रूप से निकाली गई हैं।" : ne ? "यी मिति दिइएको विवरणअनुसार व्यक्तिगत रूपमा निकालिएका हुन्।" : "Personalized for the details entered.";
  const noneLeft = hi ? "दिए गए विवरण के अनुसार इस महीने कोई तिथि शेष नहीं है।" : ne ? "दिइएको विवरणअनुसार यस महिना कुनै मिति बाँकी छैन।" : "No dates remain this month for the details entered.";
  const invalidNote = hi ? "जन्म विवरण अधूरा या अमान्य है, इसलिए व्यक्तिगत साइत नहीं निकाला गया। सामान्य तिथियाँ दिखाई गई हैं।" : ne ? "जन्म विवरण अधुरो वा अमान्य छ, त्यसैले व्यक्तिगत साइत निकालिएन। सामान्य मिति देखाइएका छन्।" : "The birth details are incomplete or invalid, so personalized sait was not calculated. The general dates are shown.";
  const onDate = (rows: MuhuratRow[]) => (selectedDate ? rows.filter((row) => row.ad === selectedDate) : rows);
  const bratabandha = onDate(bestMuhuratPerDay(keepLagan(month.bratabandha, place, "bratabandha", personal)));
  const bibaha = onDate(bestMuhuratPerDay(keepLagan(month.bibaha, place, "bibaha", personal)));
  const griha = onDate(bestMuhuratPerDay(keepSait(sait.griha, place, "griha", personal)));
  const pasni = onDate(bestMuhuratPerDay(keepSait(sait.pasni, place, "pasni", personal)));
  const chuda = onDate(bestMuhuratPerDay(keepSait(sait.chuda, place, "chuda", personal)));
  const show = (kind: LaganRite) => rite === "all" || rite === kind;
  const visibleCount = (show("bratabandha") ? bratabandha.length : 0) + (show("bibaha") ? bibaha.length : 0) + (show("griha") ? griha.length : 0) + (show("pasni") ? pasni.length : 0) + (show("chuda") ? chuda.length : 0);
  const monthRows = rite === "all"
    ? [
        ...bestMuhuratPerDay(keepLagan(month.bratabandha, place, "bratabandha", personal)),
        ...bestMuhuratPerDay(keepLagan(month.bibaha, place, "bibaha", personal)),
        ...bestMuhuratPerDay(keepSait(sait.griha, place, "griha", personal)),
        ...bestMuhuratPerDay(keepSait(sait.pasni, place, "pasni", personal)),
        ...bestMuhuratPerDay(keepSait(sait.chuda, place, "chuda", personal)),
      ]
    : riteRows(rite, day, place, personal, calendar);
  const fallbackRows = visibleCount ? [] : (selectedDate && monthRows.length ? monthRows : upcomingRiteRows(rite, place, selectedDate || day, personal, calendar));
  const fallbackTitle = selectedDate && monthRows.length
    ? (hi ? "इस महीने की उपलब्ध तिथियाँ" : ne ? "यस महिनाका उपलब्ध मिति" : "Available dates this month")
    : (hi ? "आने वाली उपलब्ध तिथियाँ" : ne ? "आउँदा उपलब्ध मिति" : "Nearest upcoming dates");
  const shuddhi = [
    ...month.guru.map((event) => ({ key: `guru-${event.kind}-${event.ad}`, ne: event.kind === "asta" ? "बृहस्पति अस्त" : "बृहस्पति उदय", en: event.kind === "asta" ? "Jupiter setting" : "Jupiter rising", event })),
    ...month.shukra.map((event) => ({ key: `shukra-${event.kind}-${event.ad}`, ne: event.kind === "asta" ? "शुक्रास्त" : "शुक्रोदय", en: event.kind === "asta" ? "Venus setting" : "Venus rising", event })),
  ];
  return (
    <div className="patro-muhurat-grid">
      {invalidPersonal ? <p className="patro-muhurat-note">{invalidNote}</p> : null}
      {rite === "all" && (shuddhi.length || month.adhika) ? (
        <section className="muhurta-shuddhi">
          <h3>{hi ? `समय शुद्धि — ${monthName}` : ne ? `समय शुद्धि — ${monthName}` : `Samaya Shuddhi — ${monthName}`}</h3>
          {shuddhi.map((item) => (
            <p key={item.key}>{hi ? item.ne.replace("बृहस्पति", "गुरु") : ne ? item.ne : item.en}: {ne ? `${hi ? BS_MONTHS_HI[item.event.bsMonth - 1] : BS_MONTHS_NE[item.event.bsMonth - 1]} ${digits(item.event.bsDay, lang)}` : formatGregorian(item.event.ad)} · {digits(item.event.time, lang)}</p>
          ))}
          {month.adhika ? <p>{hi ? "इस महीने अधिक मास है" : ne ? "अधिक मास यस महिना छ" : "Adhika Masa is present this month"}</p> : null}
        </section>
      ) : null}
      {visibleCount === 0 && (rite !== "all" || selectedDate) ? <p className="lagan-empty">{missingLaganMessage(rite, lang, selectedDate, day)}</p> : null}
      {show("bratabandha") ? <Section tone="brata" title={hi ? `व्रतबंध मुहूर्त — ${monthName}` : ne ? `व्रतबन्धमुहूर्त — ${monthName}` : `Bratabandha Muhurat — ${monthName}`} rows={bratabandha} lang={lang} empty={personal.bratabandha && month.bratabandha.length ? noneLeft : undefined} note={personal.bratabandha ? personalized : undefined} /> : null}
      {show("bibaha") ? <Section tone="bibaha" title={hi ? `विवाह मुहूर्त — ${monthName}` : ne ? `विवाहमुहूर्त — ${monthName}` : `Bibaha Muhurat — ${monthName}`} rows={bibaha} lang={lang} empty={personal.bibaha && month.bibaha.length ? noneLeft : undefined} note={personal.bibaha ? personalized : undefined} /> : null}
      {show("griha") ? <Section tone="griha" title={hi ? `गृह प्रवेश — ${monthName}` : ne ? `गृहप्रवेश — ${monthName}` : `Griha Pravesh — ${monthName}`} rows={griha} lang={lang} empty={personal.griha && sait.griha.length ? noneLeft : undefined} note={personal.griha ? personalized : undefined} /> : null}
      {show("pasni") ? <Section tone="pasni" title={hi ? `अन्नप्राशन — ${monthName}` : ne ? `पास्नी / अन्नप्राशन — ${monthName}` : `Pasni / Annaprashan — ${monthName}`} rows={pasni} lang={lang} empty={personal.pasni && sait.pasni.length ? noneLeft : undefined} note={personal.pasni ? personalized : undefined} /> : null}
      {show("chuda") ? <Section tone="chuda" title={hi ? `चूड़ाकर्म — ${monthName}` : ne ? `चूडाकर्म / छेवर — ${monthName}` : `Chudakarma / Chhewar — ${monthName}`} rows={chuda} lang={lang} empty={personal.chuda && sait.chuda.length ? noneLeft : undefined} note={personal.chuda ? personalized : undefined} /> : null}
      {fallbackRows.length ? <Section tone="bibaha" title={fallbackTitle} rows={fallbackRows} lang={lang} /> : null}
    </div>
  );
}
