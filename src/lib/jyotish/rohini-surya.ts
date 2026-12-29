import { addDays, formatLocal, localDate } from "../localtime";
import type { Place } from "../places";
import { adDaySupported, formatGregorian } from "../patro-day";
import { nakshatraIndex, NAKSHATRAS } from "./constants";
import { sunSidereal as sunLongitude } from "./ephemeris";
import { adToBs, formatBs } from "./sambat";

/** Each nakshatra spans 13°20′ of sidereal longitude. */
export const NAKSHATRA_SPAN = 360 / 27;
/** Rohini is the fourth nakshatra: 40°00′ to 53°20′ sidereal. */
export const ROHINI_START = 3 * NAKSHATRA_SPAN;
export const ROHINI_END = 4 * NAKSHATRA_SPAN;

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const utcCache = new Map<string, SuryaNakshatraUtc[]>();

/** Traditional Nepali panchang locative forms for सूर्य नक्षत्र प्रवेश. */
export const SURYA_NAKSHATRA_NE = [
  "अश्विन्याम् सूर्यः",
  "भरण्याम् सूर्यः",
  "कृत्तिकायाम् सूर्यः",
  "रोहिण्याम् सूर्यः",
  "मृगशिरसि सूर्यः",
  "आर्द्रायाम् सूर्यः",
  "पुनर्वसौ सूर्यः",
  "पुष्ये सूर्यः",
  "आश्लेषायाम् सूर्यः",
  "मघायाम् सूर्यः",
  "पूर्वफाल्गुन्याम् सूर्यः",
  "उत्तरफाल्गुन्याम् सूर्यः",
  "हस्ते सूर्यः",
  "चित्रायाम् सूर्यः",
  "स्वात्याम् सूर्यः",
  "विशाखायाम् सूर्यः",
  "अनुराधायाम् सूर्यः",
  "ज्येष्ठायाम् सूर्यः",
  "मूले सूर्यः",
  "पूर्वाषाढायाम् सूर्यः",
  "उत्तराषाढायाम् सूर्यः",
  "श्रवणे सूर्यः",
  "धनिष्ठायाम् सूर्यः",
  "शतभिषायाम् सूर्यः",
  "पूर्वभाद्रपदायाम् सूर्यः",
  "उत्तरभाद्रपदायाम् सूर्यः",
  "रेवत्याम् सूर्यः",
] as const;

export const SURYA_NAKSHATRA_EN = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishtha",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
] as const;

export type SuryaNakshatraUtc = {
  index: number;
  start: Date;
  end: Date;
};

export type SuryaNakshatraWindow = {
  index: number;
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

export type RohiniSuryaWindow = SuryaNakshatraWindow;

function sunSidereal(date: Date) {
  return sunLongitude(date);
}

function boundaryLongitude(index: number) {
  return index === 0 ? 0 : index * NAKSHATRA_SPAN;
}

function crossedBoundary(prev: number, next: number, target: number) {
  if (target === 0) return prev > 180 && next < 180;
  return prev < target && next >= target;
}

function beforeBoundary(lon: number, target: number) {
  if (target === 0) return lon > 180;
  return lon < target;
}

function findSunCrossing(target: number, from: Date, to: Date) {
  let lo = from.getTime();
  let hi = to.getTime();
  if (!beforeBoundary(sunSidereal(new Date(lo)), target) && sunSidereal(new Date(lo)) !== target) {
    return new Date(lo);
  }
  if (beforeBoundary(sunSidereal(new Date(hi)), target)) {
    throw new Error("Sun did not reach the nakshatra boundary");
  }
  for (let i = 0; i < 42; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (beforeBoundary(sunSidereal(new Date(mid)), target)) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function scanCrossing(target: number, start: Date, direction: 1 | -1, limitDays: number) {
  let cursor = start;
  for (let step = 0; step < limitDays * 2; step += 1) {
    const next = new Date(cursor.getTime() + direction * 12 * 60 * 60 * 1000);
    const from = direction === 1 ? cursor : next;
    const to = direction === 1 ? next : cursor;
    if (crossedBoundary(sunSidereal(from), sunSidereal(to), target)) {
      return findSunCrossing(target, from, to);
    }
    cursor = next;
  }
  throw new Error("Solar nakshatra crossing was not found");
}

function entryBefore(at: Date) {
  const index = nakshatraIndex(sunSidereal(at));
  const target = boundaryLongitude(index);
  const start = scanCrossing(target, at, -1, 20);
  return { index, start };
}

export function suryaNakshatraWindowsUtc(from: Date, to: Date) {
  const key = `${from.getTime()}:${to.getTime()}`;
  const cached = utcCache.get(key);
  if (cached) return cached.map((window) => ({ index: window.index, start: window.start, end: window.end }));
  const windows: SuryaNakshatraUtc[] = [];
  let current = entryBefore(from);
  while (current.start <= to) {
    const nextIndex = (current.index + 1) % 27;
    const end = scanCrossing(boundaryLongitude(nextIndex), current.start, 1, 20);
    windows.push({ index: current.index, start: current.start, end });
    current = { index: nextIndex, start: end };
    if (end > to) break;
  }
  utcCache.set(key, windows);
  return windows.map((window) => ({ index: window.index, start: window.start, end: window.end }));
}

function clockOf(local: string) {
  return local.includes(",") ? (local.split(",").pop()?.trim() ?? local) : local;
}

function digits(value: string | number, nepali: boolean) {
  const text = String(value);
  return nepali ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
}

function toPlaceWindow(window: SuryaNakshatraUtc, place: Place): SuryaNakshatraWindow {
  const durationMs = window.end.getTime() - window.start.getTime();
  const totalMinutes = Math.max(0, Math.round(durationMs / 60000));
  const startLocal = formatLocal(window.start, place.timeZone);
  const endLocal = formatLocal(window.end, place.timeZone);
  return {
    index: window.index,
    startUtc: window.start,
    endUtc: window.end,
    startDay: localDate(window.start, place.timeZone),
    endDay: localDate(window.end, place.timeZone),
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

export function suryaNakshatraForMonth(firstAd: string, lastAd: string, place: Place) {
  const from = new Date(`${addDays(firstAd, -16)}T00:00:00Z`);
  const to = new Date(`${addDays(lastAd, 16)}T23:59:59Z`);
  return suryaNakshatraWindowsUtc(from, to)
    .map((window) => toPlaceWindow(window, place))
    .filter((window) => window.startDay <= lastAd && window.endDay >= firstAd);
}

export function suryaNakshatraTitle(index: number, lang: "en" | "ne" | "hi") {
  if (lang === "ne" || lang === "hi") return SURYA_NAKSHATRA_NE[index];
  const name = SURYA_NAKSHATRA_EN[index];
  return index === 3 ? `Sun in ${name} Nakshatra (Rohinyam Suryah)` : `Sun in ${name} Nakshatra`;
}

export function suryaNakshatraBadge(index: number, lang: "en" | "ne" | "hi") {
  if (lang === "ne" || lang === "hi") return `${NAKSHATRAS[index].ne} सूर्य`;
  return index === 3 ? "Rohini Sun" : `${SURYA_NAKSHATRA_EN[index]} Sun`;
}

export function rohiniSuryaUtc(year: number) {
  const from = new Date(Date.UTC(year, 3, 15));
  const to = new Date(Date.UTC(year, 5, 20));
  const window = suryaNakshatraWindowsUtc(from, to).find((item) => item.index === 3);
  if (!window) throw new Error("Rohini Surya crossing was not found");
  return { start: window.start, end: window.end };
}

export function rohiniSuryaForPlace(year: number, place: Place): RohiniSuryaWindow {
  const utc = rohiniSuryaUtc(year);
  return toPlaceWindow({ index: 3, start: utc.start, end: utc.end }, place);
}

export function rohiniSuryaForMonth(firstAd: string, lastAd: string, place: Place) {
  return suryaNakshatraForMonth(firstAd, lastAd, place).find((window) => window.index === 3) ?? null;
}

export function rohiniDurationLabel(window: SuryaNakshatraWindow, lang: "en" | "ne" | "hi") {
  if (lang === "hi") {
    return `${digits(window.days, true)} दिन ${digits(window.hours, true)} घंटे ${digits(window.minutes, true)} मिनट`;
  }
  if (lang === "ne") {
    return `${digits(window.days, true)} दिन ${digits(window.hours, true)} घण्टा ${digits(window.minutes, true)} मिनेट`;
  }
  return `${window.days} days ${window.hours} hours ${window.minutes} minutes`;
}

export function rohiniDateLabel(day: string, lang: "en" | "ne" | "hi") {
  if (lang === "en" || !adDaySupported(day)) {
    const gregorian = formatGregorian(day);
    if (lang !== "en") return `${gregorian.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)])} ईस्वी`;
    return gregorian;
  }
  return formatBs(adToBs(day), lang === "hi" ? "hi" : "ne").replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

export function rohiniEntryLine(window: SuryaNakshatraWindow, lang: "en" | "ne" | "hi") {
  if (lang === "ne" || lang === "hi") {
    return `${SURYA_NAKSHATRA_NE[window.index]} ${digits(window.startClock, true)} बजे`;
  }
  const name = SURYA_NAKSHATRA_EN[window.index];
  const rohini = window.index === 3 ? " (Rohinyam Suryah)" : "";
  return `Sun enters ${name} Nakshatra${rohini} — ${window.startClock}`;
}

export function rohiniNoticeLines(window: SuryaNakshatraWindow, lang: "en" | "ne" | "hi") {
  const start = `${rohiniDateLabel(window.startDay, lang)} · ${lang === "en" ? window.startClock : digits(window.startClock, true)}`;
  const end = `${rohiniDateLabel(window.endDay, lang)} · ${lang === "en" ? window.endClock : digits(window.endClock, true)}`;
  const duration = rohiniDurationLabel(window, lang);
  if (lang === "hi") {
    return {
      title: SURYA_NAKSHATRA_NE[window.index],
      start: `प्रवेश: ${start}`,
      end: `निकास: ${end}`,
      duration: `अवधि: ${duration}`,
    };
  }
  if (lang === "ne") {
    return {
      title: SURYA_NAKSHATRA_NE[window.index],
      start: `प्रवेश: ${start}`,
      end: `निर्गमन: ${end}`,
      duration: `अवधि: ${duration}`,
    };
  }
  return {
    title: suryaNakshatraTitle(window.index, "en"),
    start: `Starts: ${start}`,
    end: `Ends: ${end}`,
    duration: `Duration: ${duration}`,
  };
}

export function sunInRohini(date: Date) {
  return nakshatraIndex(sunSidereal(date)) === 3;
}
