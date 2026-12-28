import type { Place } from "../places";
import { formatLocal, weekdayIndex } from "../localtime";
import { nakshatraIndex, norm360, rashiIndex } from "./constants";
import { grahaPositions, lagnaSidereal, sunMoonSidereal, sunriseAt, sunsetAt } from "./ephemeris";

export type LaganKind = "bibaha" | "bratabandha";

export type LaganWindow = {
  start: Date;
  end: Date;
  lagna: number;
  tithi: number;
  paksha: "shukla" | "krishna";
  nak: number;
  grade: "shubham" | "madhyam";
  warn: boolean;
};

export type DayLagan = {
  windows: LaganWindow[];
  reasonEn: string;
  reasonNe: string;
};

/** App settings for points the book leaves silent or that the user set separately. */
export const LAGAN_SETTINGS = {
  bibahaGuruShukra: true,
  adhikaMasa: true,
  bratabandhaKrishnaTithis: [2, 3, 5] as number[],
  /** Muhurta-Bhaskar p. 66 and Jyotih Sara leave Ashadh out. Owner community setting keeps it open. */
  bratabandhaAllowAshadh: true,
  aparahnaStart: 0.6,
  vriddhaDays: 3,
  balaDays: 3,
  minWindowMinutes: 10,
};

const BIBAHA_MONTHS = new Set([1, 2, 3, 8, 10, 11]);
const BRATA_MONTHS = new Set([10, 11, 12, 1, 2]);
const BIBAHA_NAK = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);
const BRATA_BAD_NAK = new Set([1, 2, 9, 15, 17]);
const BRATA_SHUKLA = new Set([2, 3, 5, 10, 11, 12]);
const PAPA = new Set(["surya", "mangal", "shani", "rahu", "ketu"]);
const LORDS = ["mangal", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangal", "guru", "shani", "shani", "guru"];
const EARTH_MOON = new Set([3, 4, 10, 11]);
const YOGA_SKIP: Record<number, number | "all"> = {
  0: 3,
  5: 6,
  8: 5,
  9: 6,
  12: 9,
  14: 3,
  16: "all",
  18: 30,
  26: "all",
};
const BHADRA_MUKHA: Record<number, [number, number]> = {
  3: [30, 35],
  7: [7.5, 12.5],
  10: [45, 50],
  14: [22.5, 27.5],
  17: [52.5, 57.5],
  21: [15, 20],
  24: [37.5, 42.5],
  28: [0, 5],
};
const BHADRA_PUCHHA: Record<number, [number, number]> = {
  3: [57, 60],
  7: [4.5, 7.5],
  10: [42, 45],
  14: [19.5, 22.5],
  17: [49.5, 52.5],
  21: [12, 15],
  24: [34.5, 37.5],
  28: [27, 30],
};
const FIRST_HALF_BHADRA = new Set([7, 14, 21, 28]);
const SARVAKARYA = [
  { vara: 0, nak: 12, tithi: 5 },
  { vara: 1, nak: 4, tithi: 6 },
  { vara: 2, nak: 0, tithi: 7 },
  { vara: 3, nak: 16, tithi: 8 },
  { vara: 4, nak: 7, tithi: 9 },
  { vara: 5, nak: 26, tithi: 10 },
  { vara: 6, nak: 3, tithi: 11 },
];
const ANANDA_START = [0, 4, 8, 12, 16, 20, 23];
const ANANDA_SKIP: Record<number, number | "all"> = {
  2: 1,
  5: 5,
  8: 5,
  9: 5,
  13: 4,
  14: 4,
  15: "all",
  16: "all",
  17: 2,
  21: 2,
  22: 7,
  24: "all",
};
const MRITYU: Record<number, number[]> = {
  0: [1, 6, 11],
  1: [2, 7, 12],
  2: [1, 6, 11],
  3: [3, 8, 13],
  4: [4, 9, 14],
  5: [2, 7, 12],
  6: [5, 10, 15, 30],
};
const DAGDHA = [12, 11, 5, 3, 6, 8, 9];
const VISHA = [4, 6, 7, 2, 8, 9, 7];
const KRAKACHA = [12, 11, 10, 9, 8, 7, 6];
const YAMAGHANTA = [9, 15, 5, 18, 2, 3, 12];

const sunriseCache = new Map<string, Date>();
const sunsetCache = new Map<string, Date>();
const spanCache = new Map<string, { start: number; end: number; index: number }>();

function sunriseCached(place: Place, day: string) {
  const key = `${place.id}:${day}`;
  const cached = sunriseCache.get(key);
  if (cached) return cached;
  const rise = sunriseAt(place, day);
  sunriseCache.set(key, rise);
  return rise;
}

function sunsetCached(place: Place, day: string) {
  const key = `${place.id}:${day}`;
  const cached = sunsetCache.get(key);
  if (cached) return cached;
  const set = sunsetAt(place, day);
  sunsetCache.set(key, set);
  return set;
}

function addDaysSafe(day: string) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function tithiNumber(index: number) {
  if (index === 14) return 15;
  if (index === 29) return 30;
  return (index % 15) + 1;
}

function separation(a: number, b: number) {
  const delta = Math.abs(norm360(a - b));
  return delta > 180 ? 360 - delta : delta;
}

function houseOf(grahaRashi: number, fromRashi: number) {
  return ((grahaRashi - fromRashi + 12) % 12) + 1;
}

function solarMonth(sun: number) {
  return rashiIndex(sun) + 1;
}

function tithiIndexAt(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function nakIndexAt(date: Date) {
  return nakshatraIndex(sunMoonSidereal(date).moon);
}

function yogaIndexAt(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(sun + moon) / (360 / 27));
}

function lagnaIndexAt(date: Date, place: Place) {
  return Math.floor(lagnaSidereal(date, place.latitude, place.longitude) / 30);
}

function spanAround(time: Date, indexAt: (date: Date) => number, name: string) {
  const index = indexAt(time);
  const key = `${name}:${index}:${Math.floor(time.getTime() / 3_600_000)}`;
  const cached = spanCache.get(key);
  if (cached && time.getTime() >= cached.start && time.getTime() < cached.end && cached.index === index) return cached;
  let lo = time.getTime();
  for (let step = 0; step < 36 && indexAt(new Date(lo - 2 * 3_600_000)) === index; step += 1) lo -= 2 * 3_600_000;
  let startHi = time.getTime();
  let startLo = lo - 2 * 3_600_000;
  for (let i = 0; i < 18; i += 1) {
    const mid = (startLo + startHi) / 2;
    if (indexAt(new Date(mid)) === index) startHi = mid;
    else startLo = mid;
  }
  let hi = time.getTime();
  for (let step = 0; step < 36 && indexAt(new Date(hi + 2 * 3_600_000)) === index; step += 1) hi += 2 * 3_600_000;
  let endLo = time.getTime();
  let endHi = hi + 2 * 3_600_000;
  for (let i = 0; i < 18; i += 1) {
    const mid = (endLo + endHi) / 2;
    if (indexAt(new Date(mid)) === index) endLo = mid;
    else endHi = mid;
  }
  const span = { start: startHi, end: endHi, index };
  spanCache.set(key, span);
  return span;
}

function ghatisInto(time: Date, span: { start: number; end: number }) {
  const length = Math.max(1, span.end - span.start);
  return ((time.getTime() - span.start) / length) * 60;
}

function combust(positions: ReturnType<typeof grahaPositions>, planet: "guru" | "shukra") {
  const sun = positions.find((item) => item.id === "surya");
  const body = positions.find((item) => item.id === planet);
  if (!sun || !body) return false;
  const orb = planet === "guru" ? 11 : body.retrograde ? 7 : 7.5;
  return separation(body.sidereal, sun.sidereal) <= orb;
}

const combustCache = new Map<string, boolean>();

function combustAt(time: number, planet: "guru" | "shukra") {
  const key = `${planet}:${Math.floor(time / 3_600_000)}`;
  const cached = combustCache.get(key);
  if (cached !== undefined) return cached;
  const value = combust(grahaPositions(new Date(time), false), planet);
  combustCache.set(key, value);
  return value;
}

export function guruShukraBlocked(time: Date, skipShukra = false) {
  const now = time.getTime();
  const day = 24 * 60 * 60 * 1000;
  for (const planet of ["guru", "shukra"] as const) {
    if (skipShukra && planet === "shukra") continue;
    if (combustAt(now, planet)) return planet === "guru" ? "Jupiter is asta" : "Venus is asta";
    if (combustAt(now + LAGAN_SETTINGS.vriddhaDays * day, planet)) {
      return planet === "guru" ? "Jupiter is vriddha, within 3 days of asta" : "Venus is vriddha, within 3 days of asta";
    }
    if (combustAt(now - LAGAN_SETTINGS.balaDays * day, planet) && !combustAt(now, planet)) {
      return planet === "guru" ? "Jupiter is bala, within 3 days after udaya" : "Venus is bala, within 3 days after udaya";
    }
  }
  return null;
}

function navamsaLord(sidereal: number) {
  const rashi = rashiIndex(sidereal);
  const part = Math.floor((sidereal % 30) / (30 / 9));
  const navStart = rashi % 4 === 0 ? 0 : rashi % 4 === 1 ? 9 : rashi % 4 === 2 ? 6 : 3;
  return LORDS[(navStart + part) % 12];
}

function drekkanaLord(sidereal: number) {
  const rashi = rashiIndex(sidereal);
  const part = Math.floor((sidereal % 30) / 10);
  const lordRashi = part === 0 ? rashi : part === 1 ? (rashi + 4) % 12 : (rashi + 8) % 12;
  return LORDS[lordRashi];
}

function inRange(ghati: number, range: [number, number] | undefined) {
  return Boolean(range && ghati >= range[0] && ghati < range[1]);
}

export function bhadraBlocked(time: Date, place: Place, tithi: number, moonRashi: number) {
  const karana = Math.floor(norm360(sunMoonSidereal(time).moon - sunMoonSidereal(time).sun) / 6);
  const vishti = karana !== 0 && karana < 57 && (karana - 1) % 7 === 6;
  if (!vishti) return false;
  const span = spanAround(time, tithiIndexAt, "tithi");
  const ghati = ghatisInto(time, span);
  if (inRange(ghati, BHADRA_MUKHA[tithi])) return true;
  if (inRange(ghati, BHADRA_PUCHHA[tithi])) return false;
  const rise = sunriseCached(place, localDay(time, place)).getTime();
  const set = sunsetCached(place, localDay(time, place)).getTime();
  const daytime = time.getTime() >= rise && time.getTime() < set;
  const relief = FIRST_HALF_BHADRA.has(tithi) ? !daytime : daytime;
  if (relief) return false;
  return EARTH_MOON.has(moonRashi);
}

function localDay(time: Date, place: Place) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: place.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(time);
}

export function sarvakaryaBlocked(vara: number, nak: number, tithi: number) {
  return SARVAKARYA.some((item) => item.vara === vara && item.nak === nak && item.tithi === tithi);
}

export function yogaBlocked(time: Date) {
  const yoga = yogaIndexAt(time);
  const skip = YOGA_SKIP[yoga];
  if (skip === "all") return true;
  if (!skip) return false;
  return ghatisInto(time, spanAround(time, yogaIndexAt, "yoga")) < skip;
}

/** `tithi` is the 0-29 index. The 1-15/30 number is derived here once. */
export function warnYoga(time: Date, vara: number, tithi: number, nak: number) {
  const number = tithiNumber(tithi);
  if (MRITYU[vara]?.includes(number)) return true;
  if (DAGDHA[vara] === number || VISHA[vara] === number || KRAKACHA[vara] === number) return true;
  if (YAMAGHANTA[vara] === nak) return true;
  const ananda = (nak - ANANDA_START[vara] + 27) % 27;
  const skip = ANANDA_SKIP[ananda];
  if (skip === "all") return true;
  if (skip && ghatisInto(time, spanAround(time, nakIndexAt, "nak")) < skip) return true;
  return false;
}

function raviyoga(sun: number, moon: number) {
  const from = (nakshatraIndex(moon) - nakshatraIndex(sun) + 27) % 27 + 1;
  return [4, 6, 9, 10, 13, 20].includes(from);
}

function bibahaLagnaOk(place: Place, time: Date, positions: ReturnType<typeof grahaPositions>) {
  const lagnaLon = lagnaSidereal(time, place.latitude, place.longitude);
  const lagna = Math.floor(lagnaLon / 30);
  const moon = positions.find((item) => item.id === "chandra");
  if (!moon) return false;
  const bad: Record<string, number[]> = {
    chandra: [1, 6, 7, 8, 12],
    shukra: [3, 6, 7, 8],
    guru: [7, 8],
    budha: [7, 8],
    mangal: [1, 7, 8],
    surya: [1, 7],
    shani: [1, 7],
    rahu: [1, 4, 7],
    ketu: [1, 7],
  };
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if (bad[graha.id]?.includes(house)) return false;
    if (houseOf(graha.rashi, moon.rashi) === 7) return false;
  }
  const lordHouse = (lord: string) => {
    const body = positions.find((item) => item.id === lord);
    return body ? houseOf(body.rashi, lagna) : 0;
  };
  if (lordHouse(LORDS[lagna]) === 8 || lordHouse(drekkanaLord(lagnaLon)) === 8 || lordHouse(navamsaLord(lagnaLon)) === 8) return false;
  const papaIn = (from: number, house: number) => positions.some((graha) => PAPA.has(graha.id) && houseOf(graha.rashi, from) === house);
  if (papaIn(lagna, 2) && papaIn(lagna, 12)) return false;
  if (papaIn(moon.rashi, 2) && papaIn(moon.rashi, 12)) return false;
  return true;
}

function brataLagnaOk(place: Place, time: Date, positions: ReturnType<typeof grahaPositions>) {
  const lagna = Math.floor(lagnaSidereal(time, place.latitude, place.longitude) / 30);
  const lord = positions.find((item) => item.id === LORDS[lagna]);
  if (lord && [6, 8].includes(houseOf(lord.rashi, lagna))) return false;
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if ((graha.id === "chandra" || graha.id === "guru") && (house === 6 || house === 8)) return false;
    if ((graha.id === "chandra" || graha.id === "shukra") && house === 12) return false;
    if (PAPA.has(graha.id) && (house === 1 || house === 5 || house === 8)) return false;
  }
  return true;
}

function hardFail(place: Place, day: string, time: Date, kind: LaganKind, adhika: boolean) {
  const lum = sunMoonSidereal(time);
  const month = solarMonth(lum.sun);
  if (kind === "bibaha" && !BIBAHA_MONTHS.has(month)) return "Solar month is not a Bibaha month";
  if (kind === "bratabandha" && !BRATA_MONTHS.has(month) && !(LAGAN_SETTINGS.bratabandhaAllowAshadh && month === 3)) {
    return "Solar month is not a Bratabandha month";
  }
  if (LAGAN_SETTINGS.adhikaMasa && adhika) return "Adhika masa, extended rule";
  const guruShukra = kind === "bratabandha" || LAGAN_SETTINGS.bibahaGuruShukra ? guruShukraBlocked(time) : null;
  if (guruShukra) return guruShukra;
  const tithi = Math.floor(norm360(lum.moon - lum.sun) / 12);
  const number = tithiNumber(tithi);
  const nak = nakshatraIndex(lum.moon);
  const vara = weekdayIndex(day);
  if (kind === "bratabandha") {
    if (vara === 2 || vara === 6) return "Tuesday and Saturday are avoided";
    if (BRATA_BAD_NAK.has(nak)) return "Nakshatra is excluded for Bratabandha";
    if (tithi < 15) {
      if (!BRATA_SHUKLA.has(number)) return "Tithi is excluded for Bratabandha";
    } else if (!LAGAN_SETTINGS.bratabandhaKrishnaTithis.includes(number)) {
      return "Krishna tithi is excluded for Bratabandha";
    }
  } else if (!BIBAHA_NAK.has(nak)) {
    return "Nakshatra is not a Bibaha nakshatra";
  }
  if (SARVAKARYA.some((item) => item.vara === vara && item.nak === nak && item.tithi === number)) return "Sarvakarya tyajya yoga";
  if (yogaBlocked(time)) return "Yoga opening ghatis";
  const positions = grahaPositions(time, false);
  const moon = positions.find((item) => item.id === "chandra");
  if (!moon) return "Missing Moon";
  if (bhadraBlocked(time, place, tithi, moon.rashi)) return "Bhadra";
  if (kind === "bibaha" ? !bibahaLagnaOk(place, time, positions) : !brataLagnaOk(place, time, positions)) return "Lagna is not shuddha";
  return null;
}

export function gradeAt(time: Date, day: string): { grade: "shubham" | "madhyam"; warn: boolean } {
  const lum = sunMoonSidereal(time);
  const tithi = Math.floor(norm360(lum.moon - lum.sun) / 12);
  const nak = nakshatraIndex(lum.moon);
  const warn = warnYoga(time, weekdayIndex(day), tithi, nak) && !raviyoga(lum.sun, lum.moon);
  return { grade: warn ? "madhyam" : "shubham", warn };
}

function findEdge(place: Place, day: string, kind: LaganKind, adhika: boolean, passTime: number, failTime: number) {
  let pass = passTime;
  let fail = failTime;
  for (let i = 0; i < 12; i += 1) {
    const mid = (pass + fail) / 2;
    if (hardFail(place, day, new Date(mid), kind, adhika) === null) pass = mid;
    else fail = mid;
  }
  return pass;
}

function splitPoints(place: Place, start: number, end: number) {
  const points = [start, end];
  const checks: ((date: Date) => number)[] = [
    tithiIndexAt,
    nakIndexAt,
    yogaIndexAt,
    (date) => lagnaIndexAt(date, place),
    (date) => rashiIndex(sunMoonSidereal(date).sun),
    (date) => rashiIndex(sunMoonSidereal(date).moon),
  ];
  for (const graha of ["mangal", "budha", "guru", "shukra", "shani", "rahu"] as const) {
    checks.push((date) => grahaPositions(date, false).find((item) => item.id === graha)?.rashi ?? 0);
  }
  for (const indexAt of checks) {
    let cursor = start + 1000;
    while (cursor < end - 1000) {
      const initial = indexAt(new Date(cursor));
      if (indexAt(new Date(end - 1000)) === initial) break;
      let lo = cursor;
      let hi = end;
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (indexAt(new Date(mid)) === initial) lo = mid;
        else hi = mid;
      }
      if (hi > start + 1000 && hi < end - 1000) points.push(hi);
      cursor = hi + 1000;
    }
  }
  return [...new Set(points.map((value) => Math.round(value)))].sort((a, b) => a - b);
}

export function monthBlockReason(month: number, kind: LaganKind) {
  if (kind === "bibaha" && [4, 5, 6, 7].includes(month)) {
    return { en: "Muhurta-Bhaskar p. 79 excludes Chaturmasa for Bibaha.", ne: "मुहूर्त-भास्कर पृ. ७९: विवाहमा चतुर्मास छोडिन्छ।" };
  }
  if (kind === "bibaha" && month === 9) {
    return { en: "Muhurta-Bhaskar p. 79 excludes Poush for Bibaha.", ne: "मुहूर्त-भास्कर पृ. ७९: विवाहमा पौष छोडिन्छ।" };
  }
  if (kind === "bibaha" && month === 12) {
    return { en: "Muhurta-Bhaskar p. 79 excludes Chaitra for Bibaha.", ne: "मुहूर्त-भास्कर पृ. ७९: विवाहमा चैत छोडिन्छ।" };
  }
  if (kind === "bratabandha" && month === 3 && !LAGAN_SETTINGS.bratabandhaAllowAshadh) {
    return { en: "Muhurta-Bhaskar p. 66 excludes Ashadh for Bratabandha.", ne: "मुहूर्त-भास्कर पृ. ६६: व्रतबन्धमा आषाढ छोडिन्छ।" };
  }
  if (kind === "bratabandha" && month >= 4 && month <= 9) {
    return { en: "Muhurta-Bhaskar p. 66 excludes Dakshinayana for Bratabandha.", ne: "मुहूर्त-भास्कर पृ. ६६: व्रतबन्धमा दक्षिणायन छोडिन्छ।" };
  }
  return null;
}

const dayCache = new Map<string, DayLagan>();

export function windowsForDay(day: string, place: Place, kind: LaganKind, adhika: boolean): DayLagan {
  const cacheKey = `${place.id}:${day}:${kind}:${adhika ? 1 : 0}`;
  const cached = dayCache.get(cacheKey);
  if (cached) return cached;
  const found = windowsForDayUncached(day, place, kind, adhika);
  dayCache.set(cacheKey, found);
  return found;
}

function windowsForDayUncached(day: string, place: Place, kind: LaganKind, adhika: boolean): DayLagan {
  const rise = sunriseCached(place, day);
  const set = sunsetCached(place, day);
  const next = sunriseCached(place, addDaysSafe(day));
  const end = kind === "bratabandha" ? new Date(rise.getTime() + LAGAN_SETTINGS.aparahnaStart * (set.getTime() - rise.getTime())) : next;
  const windows: LaganWindow[] = [];
  const reasons = new Map<string, number>();
  let runStart: number | null = null;
  const step = 10 * 60 * 1000;
  const consider = (from: number, to: number) => {
    if (to - from < LAGAN_SETTINGS.minWindowMinutes * 60 * 1000) return;
    const points = splitPoints(place, from, to);
    for (let index = 0; index < points.length - 1; index += 1) {
      const point = [points[index], points[index + 1]] as const;
      if (point[1] - point[0] < LAGAN_SETTINGS.minWindowMinutes * 60 * 1000) continue;
      const mid = new Date((point[0] + point[1]) / 2);
      if (hardFail(place, day, mid, kind, adhika)) continue;
      const lum = sunMoonSidereal(mid);
      const tithi = Math.floor(norm360(lum.moon - lum.sun) / 12);
      const graded = gradeAt(mid, day);
      const lagna = lagnaIndexAt(mid, place) + 1;
      const previous = windows[windows.length - 1];
      if (previous && previous.lagna === lagna && previous.grade === graded.grade && previous.tithi === tithiNumber(tithi) && previous.paksha === (tithi < 15 ? "shukla" : "krishna") && previous.nak === nakshatraIndex(lum.moon) && Math.abs(previous.end.getTime() - point[0]) < 2000) {
        previous.end = new Date(point[1]);
        continue;
      }
      windows.push({
        start: new Date(point[0]),
        end: new Date(point[1]),
        lagna,
        tithi: tithiNumber(tithi),
        paksha: tithi < 15 ? "shukla" : "krishna",
        nak: nakshatraIndex(lum.moon),
        grade: graded.grade,
        warn: graded.warn,
      });
    }
  };
  for (let time = rise.getTime(); time < end.getTime(); time += step) {
    const fail = hardFail(place, day, new Date(time), kind, adhika);
    if (fail) {
      reasons.set(fail, (reasons.get(fail) ?? 0) + 1);
      if (runStart !== null) {
        const edge = findEdge(place, day, kind, adhika, time - step, time);
        consider(runStart, edge);
        runStart = null;
      }
      continue;
    }
    if (runStart === null) {
      runStart = time === rise.getTime() ? time : findEdge(place, day, kind, adhika, time, time - step);
    }
  }
  if (runStart !== null) consider(runStart, end.getTime());
  if (windows.length) return { windows, reasonEn: "", reasonNe: "" };
  const top = [...reasons.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No shuddha lagna window";
  return { windows, reasonEn: top, reasonNe: reasonNe(top) };
}

function reasonNe(reason: string) {
  const map: Record<string, string> = {
    "Jupiter is asta": "गुरु अस्त",
    "Venus is asta": "शुक्र अस्त",
    "Jupiter is vriddha, within 3 days of asta": "गुरु वृद्ध, अस्तभन्दा ३ दिन अघि",
    "Venus is vriddha, within 3 days of asta": "शुक्र वृद्ध, अस्तभन्दा ३ दिन अघि",
    "Jupiter is bala, within 3 days after udaya": "गुरु बाल, उदयपछि ३ दिन",
    "Venus is bala, within 3 days after udaya": "शुक्र बाल, उदयपछि ३ दिन",
    "Adhika masa, extended rule": "अधिक मास, विस्तारित नियम",
    "Tuesday and Saturday are avoided": "मंगलबार र शनिबार छाडिन्छ",
    "Nakshatra is excluded for Bratabandha": "व्रतबन्धमा यो नक्षत्र छैन",
    "Tithi is excluded for Bratabandha": "व्रतबन्धमा यो तिथि छैन",
    "Krishna tithi is excluded for Bratabandha": "कृष्ण पक्षको यो तिथि छैन",
    "Nakshatra is not a Bibaha nakshatra": "विवाहको नक्षत्र होइन",
    "Sarvakarya tyajya yoga": "सर्वकार्य त्याज्य योग",
    "Yoga opening ghatis": "योगका त्याज्य घडी",
    Bhadra: "भद्रा",
    "Lagna is not shuddha": "शुद्ध लग्न छैन",
    "Solar month is not a Bibaha month": "सौर महिना विवाहको होइन",
    "Solar month is not a Bratabandha month": "सौर महिना व्रतबन्धको होइन",
  };
  return map[reason] ?? "शुद्ध लग्न छैन";
}

export function localClock(date: Date, timeZone: string) {
  return formatLocal(date, timeZone).split(",").pop()?.trim() ?? "";
}
