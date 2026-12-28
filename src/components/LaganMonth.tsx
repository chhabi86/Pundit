import React from "react";
import Link from "next/link";
import { NAKSHATRAS } from "@/lib/jyotish/constants";
import { monthMuhurat, type MuhuratRow } from "@/lib/jyotish/lagan";
import { monthSait, type SaitKind } from "@/lib/jyotish/jyotih-sara-sait";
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
import { BS_MONTHS_NE } from "@/lib/jyotish/sambat";
import { formatGregorian, gregorianMonthName } from "@/lib/patro-day";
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
        return (
          <li key={`${row.ad}-${row.start}-${row.lagna}-${row.grade}`}>
            <Link href={`/patro?day=${row.ad}&open=1`}>
              {ne ? `${BS_MONTHS_NE[row.bsMonth - 1]} ${digits(row.bsDay, lang)} (${row.gregorian})` : formatGregorian(row.ad)}
            </Link>
            <span>{ne ? VARA_NE[row.vara] : VARA_EN[row.vara]}</span>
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
    <section className={`muhurta-${tone}`}>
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

export function LaganMonth({ lang, place, day, personal = {}, invalidPersonal = false }: { lang: Lang; place: Place; day: string; personal?: PersonalInput; invalidPersonal?: boolean }) {
  const ne = lang === "ne";
  const calendar = ne ? "bs" : "ad";
  const month = monthMuhurat(day, place, calendar);
  const sait = monthSait(day, place, { grihaHouse: personal.griha?.house === "old" ? "old" : "new", calendar });
  const monthName = ne ? BS_MONTHS_NE[month.bsMonth - 1] : gregorianMonthName(day);
  const personalized = ne ? "यी मिति दिइएको विवरणअनुसार व्यक्तिगत रूपमा निकालिएका हुन्।" : "Personalized for the details entered.";
  const noneLeft = ne ? "दिइएको विवरणअनुसार यस महिना कुनै मिति बाँकी छैन।" : "No dates remain this month for the details entered.";
  const invalidNote = ne ? "जन्म विवरण अधुरो वा अमान्य छ, त्यसैले व्यक्तिगत साइत निकालिएन। सामान्य मिति देखाइएका छन्।" : "The birth details are incomplete or invalid, so personalized sait was not calculated. The general dates are shown.";
  const bratabandha = keepLagan(month.bratabandha, place, "bratabandha", personal);
  const bibaha = keepLagan(month.bibaha, place, "bibaha", personal);
  const griha = keepSait(sait.griha, place, "griha", personal);
  const pasni = keepSait(sait.pasni, place, "pasni", personal);
  const chuda = keepSait(sait.chuda, place, "chuda", personal);
  const shuddhi = [
    ...month.guru.map((event) => ({ key: `guru-${event.kind}-${event.ad}`, ne: event.kind === "asta" ? "बृहस्पति अस्त" : "बृहस्पति उदय", en: event.kind === "asta" ? "Jupiter setting" : "Jupiter rising", event })),
    ...month.shukra.map((event) => ({ key: `shukra-${event.kind}-${event.ad}`, ne: event.kind === "asta" ? "शुक्रास्त" : "शुक्रोदय", en: event.kind === "asta" ? "Venus setting" : "Venus rising", event })),
  ];
  return (
    <div className="patro-muhurat-grid">
      {invalidPersonal ? <p className="patro-muhurat-note">{invalidNote}</p> : null}
      {shuddhi.length || month.adhika ? (
        <section className="muhurta-shuddhi">
          <h3>{ne ? `समय शुद्धि — ${monthName}` : `Samaya Shuddhi — ${monthName}`}</h3>
          {shuddhi.map((item) => (
            <p key={item.key}>{ne ? item.ne : item.en}: {ne ? `${BS_MONTHS_NE[item.event.bsMonth - 1]} ${digits(item.event.bsDay, lang)}` : formatGregorian(item.event.ad)} · {digits(item.event.time, lang)}</p>
          ))}
          {month.adhika ? <p>{ne ? "अधिक मास यस महिना छ" : "Adhika Masa is present this month"}</p> : null}
        </section>
      ) : null}
      <Section tone="brata" title={ne ? `व्रतबन्धमुहूर्त — ${monthName}` : `Bratabandha Muhurat — ${monthName}`} rows={bratabandha} lang={lang} empty={personal.bratabandha && month.bratabandha.length ? noneLeft : undefined} note={[
        bratabandha.length ? (ne ? "व्रतबन्धमा कृष्ण द्वितीया, तृतीया र पञ्चमी, प्रयोगकर्ताको सेटिङ। आषाढ व्रतबन्ध समुदायको सेटिङ हो; मुहूर्त-भास्कर पृ. ६६ आषाढ छोड्छ।" : "Bratabandha keeps Krishna Dwitiya, Tritiya, and Panchami. One summer month stays open as a community setting; Muhurta-Bhaskar p. 66 leaves that month out.") : "",
        personal.bratabandha ? `${personalized} ${ne ? "गुरु, सूर्य, चन्द्र र तारा बल।" : "Guru, Surya, Chandra, and Tara bala."}` : "",
      ].filter(Boolean).join(" ") || undefined} />
      <Section tone="bibaha" title={ne ? `विवाहमुहूर्त — ${monthName}` : `Bibaha Muhurat — ${monthName}`} rows={bibaha} lang={lang} empty={personal.bibaha && month.bibaha.length ? noneLeft : undefined} note={personal.bibaha ? `${personalized}. ${ne ? "दुलहीको गुरु बल, दुलहाको सूर्य बल, चन्द्र र तारा बल, जेठाको जन्ममास।" : "Bride Guru bala, groom Surya bala, Chandra and Tara bala, and first-born janma masa."}` : undefined} />
      <Section tone="griha" title={ne ? `गृहप्रवेश — ${monthName}` : `Griha Pravesh — ${monthName}`} rows={griha} lang={lang} empty={personal.griha && sait.griha.length ? noneLeft : undefined} note={personal.griha ? `${personalized} ${ne ? "वामार्क, ढोकाको तिथि, चन्द्र र तारा बल। पुरानो घरमा श्रावण, कार्तिक र मंसिर पनि खुला छन्, र शुक्र दोष लाग्दैन।" : "Vamarka, door tithi, Chandra and Tara bala. An old house also allows Shrawan, Kartik, and Mangsir, and Shukra dosha is waived."}` : undefined} />
      <Section tone="pasni" title={ne ? `पास्नी / अन्नप्राशन — ${monthName}` : `Pasni / Annaprashan — ${monthName}`} rows={pasni} lang={lang} empty={personal.pasni && sait.pasni.length ? noneLeft : undefined} note={personal.pasni ? `${personalized}. ${ne ? "महिना, जन्म लग्न, जन्म नक्षत्र, चन्द्र र तारा बल।" : "Month window, janma lagna, janma nakshatra, Chandra and Tara bala."}` : undefined} />
      <Section tone="chuda" title={ne ? `चूडाकर्म / छेवर — ${monthName}` : `Chudakarma / Chhewar — ${monthName}`} rows={chuda} lang={lang} empty={personal.chuda && sait.chuda.length ? noneLeft : undefined} note={personal.chuda ? `${personalized}. ${ne ? "विषम वर्ष, गर्भ, जेठो छोरा, जन्म लग्न, चन्द्र र तारा बल।" : "Odd year, pregnancy, eldest son, janma lagna, Chandra and Tara bala."}` : undefined} />
    </div>
  );
}
