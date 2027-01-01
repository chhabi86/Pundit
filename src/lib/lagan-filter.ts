import { bestMuhuratPerDay, monthMuhurat, type MuhuratRow } from "@/lib/jyotish/lagan";
import { monthSait } from "@/lib/jyotish/jyotih-sara-sait";
import { adToBs, BS_MONTHS_HI, BS_MONTHS_NE } from "@/lib/jyotish/sambat";
import {
  birthChart,
  personalBibahaFail,
  personalBratabandhaFail,
  personalChudaFail,
  personalGrihaFail,
  personalPasniFail,
  guruBala,
  suryaBala,
  windowInstant,
  type PersonalInput,
} from "@/lib/jyotish/personal-sait";
import { adDaySupported, formatGregorian, gregorianMonthName } from "@/lib/patro-day";
import { LAGAN_RITES, riteName, type LaganRite } from "@/lib/lagan-rites";
import type { Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

export { LAGAN_RITES, riteName, type LaganRite };

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function laganDigits(value: string | number, lang: Lang) {
  const text = String(value);
  return lang === "en" ? text : text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

export function parseLaganRite(value: string | undefined): LaganRite | "all" {
  return LAGAN_RITES.includes(value as LaganRite) ? (value as LaganRite) : "all";
}

export function parseLaganDate(value: string | undefined) {
  return value && adDaySupported(value) ? value : "";
}

export function laganDateLabel(day: string, lang: Lang) {
  if (lang === "en") return formatGregorian(day);
  const bs = adToBs(day);
  const month = lang === "hi" ? BS_MONTHS_HI[bs.month - 1] : BS_MONTHS_NE[bs.month - 1];
  return `${laganDigits(bs.day, lang)} ${month} ${laganDigits(bs.year, lang)}`;
}

export function laganMonthLabel(day: string, lang: Lang) {
  if (lang === "en") return gregorianMonthName(day);
  const bs = adToBs(day);
  const month = lang === "hi" ? BS_MONTHS_HI[bs.month - 1] : BS_MONTHS_NE[bs.month - 1];
  return `${month} ${laganDigits(bs.year, lang)}`;
}

function riteWord(rite: LaganRite | "all", lang: Lang) {
  if (rite === "pasni" || rite === "chuda" || rite === "griha") {
    return lang === "hi" ? "साइत" : lang === "ne" ? "साइत" : "sait";
  }
  return lang === "hi" ? "लग्न" : lang === "ne" ? "लगन" : "lagan";
}

export function missingLaganMessage(rite: LaganRite | "all", lang: Lang, selectedDate: string, monthDay: string) {
  const name = riteName(rite, lang);
  const word = riteWord(rite, lang);
  if (selectedDate) {
    const date = laganDateLabel(selectedDate, lang);
    if (lang === "hi") return `${date} को ${name} ${word} नहीं है।`;
    if (lang === "ne") return `${date} मा ${name} ${word} छैन।`;
    return rite === "all" ? `No lagan or sait on ${date}` : `No ${name} ${word} on ${date}`;
  }
  const month = laganMonthLabel(monthDay, lang);
  if (lang === "hi") return `${month} में ${name} ${word} नहीं है।`;
  if (lang === "ne") return `${month} मा ${name} ${word} छैन।`;
  return rite === "all" ? `No lagan or sait in ${month}` : `No ${name} ${word} in ${month}`;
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

function keepSait(rows: MuhuratRow[], place: Place, kind: "griha" | "pasni" | "chuda", personal: PersonalInput) {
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
      return [{ ...row, grade: puja ? "madhyam" as const : row.grade }];
    }
    if (kind === "bibaha" && personal.bibaha) {
      const bride = personal.bibaha.bride ? birthChart(personal.bibaha.bride) : null;
      const groom = personal.bibaha.groom ? birthChart(personal.bibaha.groom) : null;
      if (personalBibahaFail(bride, groom, personal.bibaha.brideFirst, personal.bibaha.groomFirst, row.ad, time, row.nak, row.tithi)) return [];
      const puja = (bride && guruBala(bride.moonRashi, time) === "puja") || (groom && suryaBala(groom.moonRashi, time) === "puja");
      return [{ ...row, grade: puja ? "madhyam" as const : row.grade }];
    }
    return [row];
  });
}

export function riteRows(rite: LaganRite, day: string, place: Place, personal: PersonalInput, calendar: "bs" | "ad") {
  if (rite === "bibaha" || rite === "bratabandha") {
    const month = monthMuhurat(day, place, calendar);
    return bestMuhuratPerDay(keepLagan(month[rite], place, rite, personal));
  }
  const sait = monthSait(day, place, { grihaHouse: personal.griha?.house === "old" ? "old" : "new", calendar });
  return bestMuhuratPerDay(keepSait(sait[rite], place, rite, personal));
}

function addMonths(day: string, count: number) {
  const date = new Date(`${day.slice(0, 7)}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 10);
}

export function upcomingRiteRows(
  rite: LaganRite | "all",
  place: Place,
  afterDay: string,
  personal: PersonalInput,
  calendar: "bs" | "ad",
) {
  const rites = rite === "all" ? [...LAGAN_RITES] : [rite];
  const found: MuhuratRow[] = [];
  for (let offset = 0; offset < 12 && found.length < 8; offset += 1) {
    const monthDay = addMonths(afterDay, offset);
    if (!adDaySupported(monthDay)) break;
    for (const item of rites) {
      for (const row of riteRows(item, monthDay, place, personal, calendar)) {
        if (row.ad > afterDay) found.push(row);
      }
    }
  }
  return bestMuhuratPerDay(found).slice(0, 8);
}
