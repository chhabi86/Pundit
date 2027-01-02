import { localDate } from "../localtime";
import type { Place } from "../places";
import { formatGregorian } from "../patro-day";
import type { Lang } from "../site";
import { localClock } from "./muhurta-bhaskar";
import { adhikaMasaSpan, isAdhikaMasa } from "./lagan";
import { adToBs, formatBs, purnimantaMonthAt } from "./sambat";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export type MalmasSpan = {
  start: Date;
  end: Date;
  lunarEn: string;
  lunarNe: string;
};

function digits(value: string, lang: Lang) {
  return lang === "en" ? value : value.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

export function malmasForDay(place: Place, day: string): MalmasSpan | null {
  const span = adhikaMasaSpan(place, day);
  if (!span.adhika) return null;
  const inside = localDate(new Date(span.start.getTime() + 36 * 60 * 60 * 1000), place.timeZone);
  const lunar = purnimantaMonthAt(place, inside);
  return { start: span.start, end: span.end, lunarEn: lunar.lunarEn, lunarNe: lunar.lunarNe };
}

export function malmasOverlapping(place: Place, days: string[]) {
  const found: MalmasSpan[] = [];
  for (const day of days) {
    if (!isAdhikaMasa(place, day)) continue;
    const span = malmasForDay(place, day);
    if (!span) continue;
    if (found.some((item) => item.start.getTime() === span.start.getTime())) continue;
    found.push(span);
  }
  return found;
}

function instantLabel(instant: Date, place: Place, lang: Lang) {
  const day = localDate(instant, place.timeZone);
  const clock = digits(localClock(instant, place.timeZone), lang);
  if (lang === "en") return `${formatGregorian(day)}, ${clock}`;
  const bs = formatBs(adToBs(day), lang === "hi" ? "hi" : "ne");
  return `${bs} (${digits(formatGregorian(day), lang)}), ${clock}`;
}

export function malmasTitle(span: MalmasSpan, lang: Lang) {
  if (lang === "en") return `Malmas (Adhik ${span.lunarEn} Maas)`;
  return `मलमास (अधिक ${span.lunarNe} मास)`;
}

export function malmasRange(span: MalmasSpan, place: Place, lang: Lang) {
  const start = instantLabel(span.start, place, lang);
  const end = instantLabel(span.end, place, lang);
  if (lang === "en") return `Starts: ${start} — Ends: ${end}`;
  if (lang === "hi") return `आरंभ: ${start} — समाप्त: ${end}`;
  return `सुरु: ${start} — अन्त्य: ${end}`;
}

export function malmasNote(lang: Lang) {
  if (lang === "hi") return "विवाह, व्रतबंध और गृह प्रवेश जैसे शुभ कार्य मलमास में सामान्यतः नहीं किए जाते।";
  if (lang === "ne") return "विवाह, व्रतबन्ध र गृहप्रवेश जस्ता शुभ साइत मलमासमा सामान्यतया गरिँदैन।";
  return "Auspicious ceremonies such as vivah, bratabandha, and griha pravesh are generally avoided during Malmas.";
}

export function malmasMarker(lang: Lang) {
  return lang === "en" ? "Malmas" : "मलमास";
}
