import { addDays, formatLocal, localDate } from "../localtime";
import type { Place } from "../places";
import { adDaySupported, formatGregorian } from "../patro-day";
import { sunMoonSidereal } from "./ephemeris";
import { adToBs, formatBs } from "./sambat";

/** Panchak begins when the Moon enters Kumbha at 300° and ends when it leaves Meena at 360°. */
export const PANCHAK_START = 300;
export const PANCHAK_END = 360;

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const utcCache = new Map<string, { start: Date; end: Date }[]>();

export type PanchakWindow = {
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

function moonSidereal(date: Date) {
  return sunMoonSidereal(date).moon;
}

function clockOf(local: string) {
  return local.includes(",") ? (local.split(",").pop()?.trim() ?? local) : local;
}

function digits(value: string | number, nepali: boolean) {
  const text = String(value);
  return nepali ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
}

function findForwardCrossing(target: number, from: Date, to: Date) {
  let lo = from.getTime();
  let hi = to.getTime();
  for (let i = 0; i < 40; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    const lon = moonSidereal(new Date(mid));
    const beforeTarget = target === 360 ? lon > 180 : lon < target;
    if (beforeTarget) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function crossedStart(prev: number, next: number) {
  return prev < PANCHAK_START && next >= PANCHAK_START && next < 360;
}

function crossedEnd(prev: number, next: number) {
  return prev > 180 && next < 180;
}

function nextCrossing(kind: "start" | "end", from: Date, limitHours: number, until?: Date) {
  let cursor = from;
  let prev = moonSidereal(cursor);
  const maxSteps = limitHours * 2;
  for (let step = 0; step < maxSteps; step += 1) {
    if (until && cursor >= until) return null;
    const stepMs = 30 * 60 * 1000;
    const nextMs = until ? Math.min(cursor.getTime() + stepMs, until.getTime()) : cursor.getTime() + stepMs;
    if (nextMs <= cursor.getTime()) return null;
    const next = new Date(nextMs);
    const lon = moonSidereal(next);
    if (kind === "start" ? crossedStart(prev, lon) : crossedEnd(prev, lon)) {
      return findForwardCrossing(kind === "start" ? PANCHAK_START : 360, cursor, next);
    }
    cursor = next;
    prev = lon;
  }
  return null;
}

function toPlaceWindow(startUtc: Date, endUtc: Date, place: Place): PanchakWindow {
  const durationMs = endUtc.getTime() - startUtc.getTime();
  const totalMinutes = Math.max(0, Math.round(durationMs / 60000));
  const startLocal = formatLocal(startUtc, place.timeZone);
  const endLocal = formatLocal(endUtc, place.timeZone);
  return {
    startUtc,
    endUtc,
    startDay: localDate(startUtc, place.timeZone),
    endDay: localDate(endUtc, place.timeZone),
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

export function panchakWindowsUtc(from: Date, to: Date) {
  const key = `${from.getTime()}:${to.getTime()}`;
  const cached = utcCache.get(key);
  if (cached) return cached.map((window) => ({ start: window.start, end: window.end }));
  const windows: { start: Date; end: Date }[] = [];
  let cursor = from;
  while (cursor < to) {
    const start = nextCrossing("start", cursor, 24 * 40, to);
    if (!start || start > to) break;
    const end = nextCrossing("end", start, 24 * 8);
    if (!end) break;
    windows.push({ start, end });
    cursor = new Date(end.getTime() + 60 * 60 * 1000);
  }
  utcCache.set(key, windows);
  return windows.map((window) => ({ start: window.start, end: window.end }));
}

export function panchakForMonth(firstAd: string, lastAd: string, place: Place) {
  const from = new Date(`${addDays(firstAd, -8)}T00:00:00Z`);
  const to = new Date(`${addDays(lastAd, 8)}T23:59:59Z`);
  return panchakWindowsUtc(from, to)
    .map((window) => toPlaceWindow(window.start, window.end, place))
    .filter((window) => window.startDay <= lastAd && window.endDay >= firstAd);
}

export function panchakDurationLabel(window: PanchakWindow, lang: "en" | "ne" | "hi") {
  if (lang === "hi") {
    return `${digits(window.days, true)} दिन ${digits(window.hours, true)} घंटे ${digits(window.minutes, true)} मिनट`;
  }
  if (lang === "ne") {
    return `${digits(window.days, true)} दिन ${digits(window.hours, true)} घण्टा ${digits(window.minutes, true)} मिनेट`;
  }
  return `${window.days} days ${window.hours} hours ${window.minutes} minutes`;
}

export function panchakDateLabel(day: string, lang: "en" | "ne" | "hi") {
  if (lang === "en" || !adDaySupported(day)) {
    const gregorian = formatGregorian(day);
    if (lang === "hi") return `${gregorian.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)])} ईस्वी`;
    return lang === "ne" ? `${gregorian} ईस्वी` : gregorian;
  }
  return formatBs(adToBs(day), lang === "hi" ? "hi" : "ne").replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

export function panchakStartLine(window: PanchakWindow, lang: "en" | "ne" | "hi") {
  if (lang === "hi") return `पंचक आरंभ ${digits(window.startClock, true)} बजे`;
  if (lang === "ne") return `पञ्चकारम्भ ${digits(window.startClock, true)} बजे`;
  return `Panchak Arambha — ${window.startClock}`;
}

export function panchakEndLine(window: PanchakWindow, lang: "en" | "ne" | "hi") {
  if (lang === "hi") return `पंचक समाप्त ${digits(window.endClock, true)} बजे`;
  if (lang === "ne") return `पञ्चक समाप्त ${digits(window.endClock, true)} बजे`;
  return `Panchak Samapta — ${window.endClock}`;
}

export function panchakNoticeLines(window: PanchakWindow, lang: "en" | "ne" | "hi") {
  const start = `${panchakDateLabel(window.startDay, lang)} · ${lang === "en" ? window.startClock : digits(window.startClock, true)}`;
  const end = `${panchakDateLabel(window.endDay, lang)} · ${lang === "en" ? window.endClock : digits(window.endClock, true)}`;
  const duration = panchakDurationLabel(window, lang);
  if (lang === "hi") {
    return {
      title: "पंचक",
      start: `पंचक आरंभ: ${start}`,
      end: `पंचक समाप्त: ${end}`,
      duration: `अवधि: ${duration}`,
    };
  }
  if (lang === "ne") {
    return {
      title: "पञ्चक",
      start: `पञ्चकारम्भ: ${start}`,
      end: `पञ्चक समाप्त: ${end}`,
      duration: `अवधि: ${duration}`,
    };
  }
  return {
    title: "Panchak",
    start: `Panchak Arambha: ${start}`,
    end: `Panchak Samapta: ${end}`,
    duration: `Duration: ${duration}`,
  };
}

export function moonLongitude(date: Date) {
  return moonSidereal(date);
}
