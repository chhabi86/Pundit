import { formatLocal, localDate } from "../localtime";
import type { Place } from "../places";
import { adDaySupported, formatGregorian } from "../patro-day";
import { nakshatraIndex } from "./constants";
import { sunMoonSidereal } from "./ephemeris";
import { adToBs, formatBs } from "./sambat";

/** Rohini is the fourth nakshatra: 40°00′ to 53°20′ sidereal. */
export const ROHINI_START = 40;
export const ROHINI_END = 40 + 360 / 27;

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const utcCache = new Map<number, { start: Date; end: Date }>();

export type RohiniSuryaWindow = {
  startUtc: Date;
  endUtc: Date;
  startDay: string;
  endDay: string;
  startLocal: string;
  endLocal: string;
  startClock: string;
  endClock: string;
  durationMs: number;
  days: number;
  hours: number;
  minutes: number;
};

function sunSidereal(date: Date) {
  return sunMoonSidereal(date).sun;
}

function findSunCrossing(target: number, from: Date, to: Date) {
  let lo = from.getTime();
  let hi = to.getTime();
  if (sunSidereal(new Date(lo)) >= target) return new Date(lo);
  if (sunSidereal(new Date(hi)) < target) throw new Error("Sun did not reach the Rohini boundary");
  for (let i = 0; i < 42; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (sunSidereal(new Date(mid)) < target) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function scanUntil(target: number, start: Date, limitDays: number) {
  let cursor = start;
  for (let step = 0; step < limitDays * 2; step += 1) {
    const next = new Date(cursor.getTime() + 12 * 60 * 60 * 1000);
    if (sunSidereal(next) >= target) return findSunCrossing(target, cursor, next);
    cursor = next;
  }
  throw new Error("Rohini Surya crossing was not found");
}

export function rohiniSuryaUtc(year: number) {
  const cached = utcCache.get(year);
  if (cached) return cached;
  const searchFrom = new Date(Date.UTC(year, 3, 15));
  const start = scanUntil(ROHINI_START, searchFrom, 50);
  const end = scanUntil(ROHINI_END, start, 20);
  const window = { start, end };
  utcCache.set(year, window);
  return window;
}

function clockOf(local: string) {
  return local.includes(",") ? (local.split(",").pop()?.trim() ?? local) : local;
}

function digits(value: string | number, nepali: boolean) {
  const text = String(value);
  return nepali ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
}

export function rohiniSuryaForPlace(year: number, place: Place): RohiniSuryaWindow {
  const utc = rohiniSuryaUtc(year);
  const durationMs = utc.end.getTime() - utc.start.getTime();
  const totalMinutes = Math.max(0, Math.round(durationMs / 60000));
  const startLocal = formatLocal(utc.start, place.timeZone);
  const endLocal = formatLocal(utc.end, place.timeZone);
  return {
    startUtc: utc.start,
    endUtc: utc.end,
    startDay: localDate(utc.start, place.timeZone),
    endDay: localDate(utc.end, place.timeZone),
    startLocal,
    endLocal,
    startClock: clockOf(startLocal),
    endClock: clockOf(endLocal),
    durationMs,
    days: Math.floor(totalMinutes / (24 * 60)),
    hours: Math.floor((totalMinutes % (24 * 60)) / 60),
    minutes: totalMinutes % 60,
  };
}

export function rohiniSuryaForMonth(firstAd: string, lastAd: string, place: Place) {
  const startMonth = Number(firstAd.slice(5, 7));
  const endMonth = Number(lastAd.slice(5, 7));
  const nearRohini = [startMonth, endMonth].some((month) => month >= 4 && month <= 7);
  if (!nearRohini) return null;
  const years = new Set([Number(firstAd.slice(0, 4)), Number(lastAd.slice(0, 4))]);
  if (Number(firstAd.slice(5, 7)) <= 2) years.add(Number(firstAd.slice(0, 4)) - 1);
  for (const year of years) {
    const window = rohiniSuryaForPlace(year, place);
    if (window.startDay <= lastAd && window.endDay >= firstAd) return window;
  }
  return null;
}

export function rohiniDurationLabel(window: RohiniSuryaWindow, lang: "en" | "ne") {
  if (lang === "ne") {
    return `${digits(window.days, true)} दिन ${digits(window.hours, true)} घण्टा ${digits(window.minutes, true)} मिनेट`;
  }
  return `${window.days} days ${window.hours} hours ${window.minutes} minutes`;
}

export function rohiniDateLabel(day: string, lang: "en" | "ne") {
  if (lang === "en" || !adDaySupported(day)) {
    const gregorian = formatGregorian(day);
    return lang === "ne" ? `${gregorian} ईस्वी` : gregorian;
  }
  return formatBs(adToBs(day), "ne").replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

export function rohiniEntryLine(window: RohiniSuryaWindow, lang: "en" | "ne") {
  if (lang === "ne") {
    return `रोहिण्याम् सूर्यः ${digits(window.startClock, true)} बजे`;
  }
  return `Rohinyam Suryah (Sun enters Rohini Nakshatra) — ${window.startClock}`;
}

export function rohiniNoticeLines(window: RohiniSuryaWindow, lang: "en" | "ne") {
  const start = `${rohiniDateLabel(window.startDay, lang)} · ${lang === "ne" ? digits(window.startClock, true) : window.startClock}`;
  const end = `${rohiniDateLabel(window.endDay, lang)} · ${lang === "ne" ? digits(window.endClock, true) : window.endClock}`;
  const duration = rohiniDurationLabel(window, lang);
  if (lang === "ne") {
    return {
      title: "रोहिण्याम् सूर्यः",
      start: `प्रवेश: ${start}`,
      end: `निर्गमन: ${end}`,
      duration: `अवधि: ${duration}`,
    };
  }
  return {
    title: "Rohinyam Suryah · Sun in Rohini Nakshatra",
    start: `Starts: ${start}`,
    end: `Ends: ${end}`,
    duration: `Duration: ${duration}`,
  };
}

export function sunInRohini(date: Date) {
  return nakshatraIndex(sunSidereal(date)) === 3;
}
