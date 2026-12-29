import { addDays, weekdayIndex } from "../localtime";
import type { Place } from "../places";
import { BS_END_YEAR, BS_EPOCH_AD, BS_MONTH_DAYS, BS_START_YEAR } from "./bs-calendar";
import { rashiIndex } from "./constants";
import { sunriseAt, sunMoonSidereal } from "./ephemeris";

export const BS_MONTHS_EN = [
  "Baisakh",
  "Jestha",
  "Ashadh",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
];

export const BS_MONTHS_NE = [
  "वैशाख",
  "जेठ",
  "असार",
  "साउन",
  "भदौ",
  "असोज",
  "कात्तिक",
  "मंसिर",
  "पुस",
  "माघ",
  "फागुन",
  "चैत",
];

const LUNAR_EN = [
  "Chaitra",
  "Vaishakha",
  "Jyeshtha",
  "Ashadha",
  "Shravana",
  "Bhadrapada",
  "Ashwin",
  "Kartik",
  "Margashirsha",
  "Pausha",
  "Magha",
  "Phalguna",
];

const LUNAR_NE = [
  "चैत",
  "वैशाख",
  "ज्येष्ठ",
  "आषाढ",
  "श्रावण",
  "भाद्रपद",
  "आश्विन",
  "कार्तिक",
  "मार्गशीर्ष",
  "पौष",
  "माघ",
  "फाल्गुन",
];

/** Newar month names, aligned so Kartik purnima falls in Kachhala. */
const NS_MONTHS_EN = [
  "Chaula",
  "Bachhala",
  "Tachhala",
  "Dilla",
  "Gunla",
  "Yanla",
  "Kaula",
  "Kachhala",
  "Thinla",
  "Pohela",
  "Silla",
  "Chilla",
];

const NS_MONTHS_NE = [
  "चौला",
  "बछला",
  "तछला",
  "दिल्ला",
  "गुंला",
  "ञंला",
  "कौला",
  "कछला",
  "थिंला",
  "पोहेला",
  "सिल्ला",
  "चिल्ला",
];

const SAKA_MONTHS_EN = [
  "Chaitra",
  "Vaishakha",
  "Jyeshtha",
  "Ashadha",
  "Shravana",
  "Bhadra",
  "Ashwin",
  "Kartika",
  "Agrahayana",
  "Pausha",
  "Magha",
  "Phalguna",
];

const SAKA_MONTHS_NE = ["चैत", "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्र", "आश्विन", "कार्तिक", "अग्रहायण", "पौष", "माघ", "फाल्गुन"];

export type BsDate = { year: number; month: number; day: number };

function dayNumber(day: string): number {
  return Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
}

export function adToBs(day: string): BsDate {
  let remaining = dayNumber(day) - dayNumber(BS_EPOCH_AD);
  if (remaining < 0) throw new Error("Date is before the Bikram Sambat table");
  for (let year = BS_START_YEAR; year <= BS_END_YEAR; year += 1) {
    const months = BS_MONTH_DAYS[year];
    const yearDays = months.reduce((sum, days) => sum + days, 0);
    if (remaining >= yearDays) {
      remaining -= yearDays;
      continue;
    }
    for (let month = 0; month < 12; month += 1) {
      if (remaining < months[month]) return { year, month: month + 1, day: remaining + 1 };
      remaining -= months[month];
    }
  }
  throw new Error("Date is after the Bikram Sambat table");
}

export function bsToAd(year: number, month: number, day: number): string {
  let days = 0;
  for (let y = BS_START_YEAR; y < year; y += 1) {
    days += BS_MONTH_DAYS[y].reduce((sum, count) => sum + count, 0);
  }
  const months = BS_MONTH_DAYS[year];
  if (!months || month < 1 || month > 12 || day < 1 || day > months[month - 1]) {
    throw new Error("Invalid Bikram Sambat date");
  }
  for (let m = 0; m < month - 1; m += 1) days += months[m];
  days += day - 1;
  return addDays(BS_EPOCH_AD, days);
}

export function bsMonthLength(year: number, month: number): number {
  return BS_MONTH_DAYS[year]?.[month - 1] ?? 0;
}

function gregorianLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Indian national calendar (Saka). The year begins on 22 March, or 21 March in a Gregorian leap year. */
export function shakaDate(day: string) {
  const year = Number(day.slice(0, 4));
  const startMonthDay = gregorianLeap(year) ? "03-21" : "03-22";
  const start = `${year}-${startMonthDay}`;
  const shakaYear = day >= start ? year - 78 : year - 79;
  const yearStart = day >= start ? start : `${year - 1}-${gregorianLeap(year - 1) ? "03-21" : "03-22"}`;
  let offset = dayNumber(day) - dayNumber(yearStart);
  const lengths = [gregorianLeap(Number(yearStart.slice(0, 4))) ? 31 : 30, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
  let monthIndex = 0;
  while (offset >= lengths[monthIndex]) {
    offset -= lengths[monthIndex];
    monthIndex += 1;
  }
  return {
    year: shakaYear,
    month: monthIndex + 1,
    day: offset + 1,
    monthEn: SAKA_MONTHS_EN[monthIndex],
    monthNe: SAKA_MONTHS_NE[monthIndex],
  };
}

function sunMoon(date: Date) {
  return sunMoonSidereal(date);
}

function tithiAt(date: Date): number {
  const { sun, moon } = sunMoon(date);
  return Math.floor((((moon - sun) % 360) + 360) % 360 / 12);
}

function elongation(date: Date): number {
  const { sun, moon } = sunMoon(date);
  return (((moon - sun) % 360) + 360) % 360;
}

/** Instant when the Moon-Sun elongation next reaches `target`, searching forward or back. */
function findCrossing(start: Date, target: number, direction: 1 | -1): Date {
  const step = direction * 3 * 60 * 60 * 1000;
  let previousTime = start.getTime();
  let previous = elongation(start);
  for (let i = 0; i < 360; i += 1) {
    const time = previousTime + step;
    const current = elongation(new Date(time));
    const hit =
      direction === 1
        ? previous <= current
          ? previous < target && current >= target
          : target > previous || target <= current
        : previous >= current
          ? previous > target && current <= target
          : target < previous || target >= current;
    if (hit && !(direction === 1 && Math.abs(previous - target) < 1e-6)) {
      return refineCrossing(Math.min(previousTime, time), Math.max(previousTime, time), target);
    }
    previousTime = time;
    previous = current;
  }
  throw new Error("Lunar crossing not found");
}

function refineCrossing(loStart: number, hiStart: number, target: number): Date {
  let lo = loStart;
  let hi = hiStart;
  const startValue = elongation(new Date(lo));
  for (let i = 0; i < 32; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    let value = elongation(new Date(mid));
    let goal = target;
    if (startValue > 300 && target < 60) {
      if (value < 60) value += 360;
      goal = target + 360;
    }
    if (value < goal) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

const nsYearCache = new Map<string, string>();

/**
 * Amanta month: from one new moon to the next. The month is named by the
 * Sun's sidereal rashi at the new moon that closes that month, after any
 * sankranti inside the month. Naming from the full-moon Sun sign put
 * Phalguna Purnima 2026 in Magha and moved Holi into April.
 */
function newMoonAfter(date: Date) {
  return findCrossing(new Date(date.getTime() + 36 * 60 * 60 * 1000), 0, 1);
}

/** An intercalary month has no sankranti, so it takes the name of the month that follows. */
function amantaIndexEndingAt(closingNewMoon: Date): number {
  const previousNewMoon = findCrossing(new Date(closingNewMoon.getTime() - 36 * 60 * 60 * 1000), 0, -1);
  const startRashi = rashiIndex(sunMoon(previousNewMoon).sun);
  const endRashi = rashiIndex(sunMoon(closingNewMoon).sun);
  if (startRashi === endRashi) return amantaIndexEndingAt(newMoonAfter(closingNewMoon));
  return endRashi;
}

const amantaCache = new Map<string, ReturnType<typeof amantaMonthUncached>>();
const purnimantaCache = new Map<string, { lunarEn: string; lunarNe: string }>();

function placeDayKey(place: Place, day: string) {
  return `${place.id}:${place.latitude}:${place.longitude}:${place.timeZone}:${day}`;
}

function amantaMonthAt(place: Place, day: string) {
  const key = placeDayKey(place, day);
  const cached = amantaCache.get(key);
  if (cached) return cached;
  const value = amantaMonthUncached(place, day);
  if (amantaCache.size > 4000) amantaCache.clear();
  amantaCache.set(key, value);
  return value;
}

function amantaMonthUncached(place: Place, day: string) {
  const sunrise = sunriseAt(place, day);
  const previousNewMoon = findCrossing(sunrise, 0, -1);
  const closingNewMoon = newMoonAfter(previousNewMoon);
  const index = amantaIndexEndingAt(closingNewMoon);
  return {
    index,
    lunarEn: LUNAR_EN[index],
    lunarNe: LUNAR_NE[index],
    nsEn: NS_MONTHS_EN[index],
    nsNe: NS_MONTHS_NE[index],
  };
}

/** Purnimanta month changes at the end of Purnima, so Krishna paksha belongs to the next name. The month is named from the Sun at the new moon that follows that Purnima. */
export function purnimantaMonthAt(place: Place, day: string) {
  const key = placeDayKey(place, day);
  const cached = purnimantaCache.get(key);
  if (cached) return cached;
  const value = purnimantaMonthUncached(place, day);
  if (purnimantaCache.size > 4000) purnimantaCache.clear();
  purnimantaCache.set(key, value);
  return value;
}

function purnimantaMonthUncached(place: Place, day: string) {
  const sunrise = sunriseAt(place, day);
  const tithi = tithiAt(sunrise);
  const purnima = tithi < 15 ? findCrossing(sunrise, 180, 1) : findCrossing(sunrise, 180, -1);
  const closingNewMoon = newMoonAfter(purnima);
  const namedMoon = tithi < 15 ? closingNewMoon : newMoonAfter(closingNewMoon);
  const named = amantaIndexEndingAt(namedMoon);
  return { lunarEn: LUNAR_EN[named], lunarNe: LUNAR_NE[named] };
}

/** Kartik Shukla Pratipada, the Nepal Sambat new year, found from the local sunrise tithi. */
export function nepalSambatNewYear(place: Place, gregorianYear: number): string {
  const key = `${place.id}:${gregorianYear}`;
  const cached = nsYearCache.get(key);
  if (cached) return cached;
  for (let day = `${gregorianYear}-10-15`; day <= `${gregorianYear}-11-25`; day = addDays(day, 1)) {
    const sunrise = sunriseAt(place, day);
    if (tithiAt(sunrise) !== 0) continue;
    const month = amantaMonthAt(place, day);
    if (month.lunarEn === "Kartik") {
      nsYearCache.set(key, day);
      return day;
    }
  }
  const fallback = `${gregorianYear}-11-01`;
  nsYearCache.set(key, fallback);
  return fallback;
}

export function nepalSambat(place: Place, day: string) {
  const year = Number(day.slice(0, 4));
  const newYear = nepalSambatNewYear(place, year);
  const nsYear = day >= newYear ? year - 879 : year - 880;
  const month = amantaMonthAt(place, day);
  const tithi = tithiAt(sunriseAt(place, day));
  const pakshaEn = tithi < 15 ? "Thwa" : "Ga";
  const pakshaNe = tithi < 15 ? "थ्व" : "गा";
  const tithiNumber = (tithi % 15) + 1;
  return {
    year: nsYear,
    monthEn: month.nsEn,
    monthNe: month.nsNe,
    pakshaEn,
    pakshaNe,
    tithiNumber,
    lunarMonthEn: month.lunarEn,
    lunarMonthNe: month.lunarNe,
  };
}

export function neDigits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
}

export const BS_MONTHS_HI = [
  "बैसाख",
  "जेठ",
  "आषाढ़",
  "सावन",
  "भादों",
  "आश्विन",
  "कार्तिक",
  "अगहन",
  "पूस",
  "माघ",
  "फाल्गुन",
  "चैत्र",
];

export function formatBs(bs: BsDate, lang: "en" | "ne" | "hi"): string {
  if (lang === "ne") return `${neDigits(bs.year)} ${BS_MONTHS_NE[bs.month - 1]} ${neDigits(bs.day)} गते`;
  if (lang === "hi") return `${neDigits(bs.year)} ${BS_MONTHS_HI[bs.month - 1]} ${neDigits(bs.day)}`;
  return `${bs.day} ${BS_MONTHS_EN[bs.month - 1]} ${bs.year}`;
}

export { weekdayIndex };
