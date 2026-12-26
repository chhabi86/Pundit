import type { Place } from "../places";
import { formatLocal, localDate, weekdayIndex } from "../localtime";
import { nakshatraIndex, norm360, rashiIndex } from "./constants";
import { grahaPositions, lagnaSidereal, sunriseAt } from "./ephemeris";
import { adToBs, bsMonthLength, bsToAd } from "./sambat";

export type LaganKind = "bibaha" | "bratabandha";

export type LaganDay = {
  ad: string;
  bsDay: number;
  ok: boolean;
  reasonEn: string;
  reasonNe: string;
};

const BRATABANDHA_MONTHS = new Set([10, 11, 12, 1, 2, 3]);
const CHAUMASA = new Set([4, 5, 6, 7]);
const BIBAHA_NAK = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);
const BRATA_NAK = new Set([0, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26]);
const BIBAHA_TITHI = new Set([1, 2, 3, 5, 7, 8, 10, 11, 12, 13, 15]);
const BRATA_TITHI = new Set([2, 3, 5, 7, 10, 11, 12, 13]);
const BAD_YOGA = new Set([0, 5, 8, 9, 12, 14, 16, 18, 26]);
const adhikaCache = new Map<string, boolean>();

function sunMoon(date: Date) {
  const positions = grahaPositions(date);
  const sun = positions.find((item) => item.id === "surya");
  const moon = positions.find((item) => item.id === "chandra");
  if (!sun || !moon) throw new Error("Missing luminaries");
  return { sun: sun.sidereal, moon: moon.sidereal };
}

function elongation(date: Date) {
  const { sun, moon } = sunMoon(date);
  return norm360(moon - sun);
}

function separation(a: number, b: number) {
  const delta = Math.abs(norm360(a - b));
  return delta > 180 ? 360 - delta : delta;
}

function findNewMoon(start: Date, direction: 1 | -1) {
  let cursor = start;
  for (let step = 0; step < 80; step += 1) {
    const next = new Date(cursor.getTime() + direction * 12 * 60 * 60 * 1000);
    const before = elongation(cursor);
    const after = elongation(next);
    const crossed = direction === 1 ? before > 300 && after < 60 : before < 60 && after > 300;
    if (crossed || (direction === 1 && after < before && before < 20) || (direction === -1 && after > before && before > 340)) {
      let lo = Math.min(cursor.getTime(), next.getTime());
      let hi = Math.max(cursor.getTime(), next.getTime());
      for (let i = 0; i < 28; i += 1) {
        const mid = (lo + hi) / 2;
        if (elongation(new Date(mid)) < 180) hi = mid;
        else lo = mid;
      }
      return new Date(hi);
    }
    cursor = next;
  }
  return start;
}

const sunriseCache = new Map<string, Date>();

function sunriseCached(place: Place, day: string) {
  const key = `${place.id}:${day}`;
  const cached = sunriseCache.get(key);
  if (cached) return cached;
  const rise = sunriseAt(place, day);
  sunriseCache.set(key, rise);
  return rise;
}

function isAdhikaMasa(place: Place, day: string) {
  const dayKey = `${place.id}:${day}`;
  const dayCached = adhikaCache.get(dayKey);
  if (dayCached !== undefined) return dayCached;
  const sunrise = sunriseCached(place, day);
  const previous = findNewMoon(sunrise, -1);
  const key = `${place.id}:${previous.toISOString().slice(0, 13)}`;
  const cached = adhikaCache.get(key);
  if (cached !== undefined) {
    adhikaCache.set(dayKey, cached);
    return cached;
  }
  const next = findNewMoon(new Date(previous.getTime() + 36 * 60 * 60 * 1000), 1);
  const startRashi = rashiIndex(sunMoon(previous).sun);
  const endRashi = rashiIndex(sunMoon(new Date(next.getTime() - 60 * 60 * 1000)).sun);
  const adhika = startRashi === endRashi;
  adhikaCache.set(key, adhika);
  adhikaCache.set(dayKey, adhika);
  return adhika;
}

function tithiNumber(index: number) {
  if (index === 14) return 15;
  if (index === 29) return 30;
  return (index % 15) + 1;
}

function combustPlanet(positions: ReturnType<typeof grahaPositions>, planet: "guru" | "shukra") {
  const sun = positions.find((item) => item.id === "surya");
  const body = positions.find((item) => item.id === planet);
  if (!sun || !body) return false;
  const orb = planet === "guru" ? 11 : body.retrograde ? 7 : 7.5;
  return separation(body.sidereal, sun.sidereal) <= orb;
}

function lagnaClean(place: Place, when: Date, kind: LaganKind) {
  const lagna = Math.floor(lagnaSidereal(when, place.latitude, place.longitude) / 30);
  const positions = grahaPositions(when);
  for (const graha of positions) {
    const house = ((graha.rashi - lagna + 12) % 12) + 1;
    if (house === 11) continue;
    if (kind === "bibaha" && house === 7) return null;
    if (graha.id === "shukra" && house === 6) return null;
    if (graha.id === "chandra" && (house === 8 || house === 12)) return null;
    if (graha.id === "mangal" && (house === 7 || house === 8)) return null;
  }
  return lagna + 1;
}

function windowOk(place: Place, when: Date, kind: LaganKind) {
  const positions = grahaPositions(when);
  const sun = positions.find((item) => item.id === "surya");
  const moon = positions.find((item) => item.id === "chandra");
  if (!sun || !moon) return null;
  if (combustPlanet(positions, "guru") || combustPlanet(positions, "shukra")) return null;
  const tithi = Math.floor(norm360(moon.sidereal - sun.sidereal) / 12);
  const number = tithiNumber(tithi);
  const nak = nakshatraIndex(moon.sidereal);
  const yoga = Math.floor(norm360(sun.sidereal + moon.sidereal) / (360 / 27));
  const karana = Math.floor(norm360(moon.sidereal - sun.sidereal) / 6);
  if (number === 4 || number === 9 || number === 14 || (number === 15 && tithi >= 15)) return null;
  if (karana !== 0 && karana < 57 && (karana - 1) % 7 === 6) return null;
  if (kind === "bibaha") {
    if (!BIBAHA_TITHI.has(number) || !BIBAHA_NAK.has(nak)) return null;
  } else if (!BRATA_TITHI.has(number) || !BRATA_NAK.has(nak) || number === 8) {
    return null;
  }
  const clean = lagnaClean(place, when, kind);
  if (!clean) return null;
  return { lagna: clean, tithi: number, nak, yoga, clean: true, badYoga: BAD_YOGA.has(yoga) };
}

function scanDay(day: string, place: Place, kind: LaganKind) {
  const start = sunriseCached(place, day);
  const end = sunriseCached(place, addDaysSafe(day));
  let best: { lagna: number; tithi: number; nak: number; clean: boolean; badYoga: boolean } | null = null;
  for (let time = start.getTime(); time < end.getTime(); time += 10 * 60 * 1000) {
    const hit = windowOk(place, new Date(time), kind);
    if (!hit) continue;
    if (!best || (!hit.badYoga && best.badYoga)) best = hit;
  }
  return best;
}

export function laganForDay(day: string, place: Place, kind: LaganKind): LaganDay {
  const bs = adToBs(day);
  const fail = (reasonEn: string, reasonNe: string): LaganDay => ({ ad: day, bsDay: bs.day, ok: false, reasonEn, reasonNe });
  if (CHAUMASA.has(bs.month)) return fail("Chaumasa", "चौमासा");
  if (kind === "bibaha" && bs.month === 12) return fail("Chaitra", "चैत");
  if (kind === "bibaha" && bs.month === 9) return fail("Poush, Kharmas", "पुस, खरमास");
  if (kind === "bibaha" && ![1, 2, 3, 8, 10, 11].includes(bs.month)) return fail("Not a marriage month", "विवाहको महिना होइन");
  if (kind === "bratabandha" && !BRATABANDHA_MONTHS.has(bs.month)) return fail("Dakshinayana", "दक्षिणायन");
  if (kind === "bratabandha" && (weekdayIndex(day) === 2 || weekdayIndex(day) === 6)) {
    return fail("Tuesday and Saturday are avoided", "मंगलबार र शनिबार छाडिन्छ");
  }
  if (isAdhikaMasa(place, day)) return fail("Adhika masa", "अधिक मास");
  const sunrise = grahaPositions(sunriseCached(place, day));
  if (combustPlanet(sunrise, "guru") && combustPlanet(grahaPositions(sunriseCached(place, addDaysSafe(day))), "guru")) {
    return fail("Jupiter is combust", "गुरु अस्त");
  }
  if (combustPlanet(sunrise, "shukra") && combustPlanet(grahaPositions(sunriseCached(place, addDaysSafe(day))), "shukra")) {
    return fail("Venus is combust", "शुक्र अस्त");
  }
  if (!scanDay(day, place, kind)) return fail("No clean lagna window", "शुद्ध लग्न छैन");
  return { ad: day, bsDay: bs.day, ok: true, reasonEn: "", reasonNe: "" };
}

const monthCache = new Map<string, LaganDay[]>();

export function laganForMonth(day: string, place: Place, kind: LaganKind) {
  const bs = adToBs(day);
  const length = bsMonthLength(bs.year, bs.month);
  const cacheKey = `${place.id}:${bs.year}:${bs.month}:${kind}`;
  const cached = monthCache.get(cacheKey);
  const days = cached ?? Array.from({ length }, (_, index) => laganForDay(bsToAd(bs.year, bs.month, index + 1), place, kind));
  if (!cached) monthCache.set(cacheKey, days);
  const selected = days.find((item) => item.ad === day) ?? laganForDay(day, place, kind);
  const open = days.filter((item) => item.ok);
  const reasons = [...new Set(days.filter((item) => !item.ok).map((item) => item.reasonEn))];
  return { selected, days: open, reasonsEn: reasons, reasonsNe: [...new Set(days.filter((item) => !item.ok).map((item) => item.reasonNe))] };
}

export type MuhuratGrade = "shubham" | "madhyam" | "kanishtham";

export type MuhuratRow = {
  ad: string;
  bsMonth: number;
  bsDay: number;
  gregorian: string;
  vara: number;
  lagna: number;
  grade: MuhuratGrade;
};

export type CombustionEvent = {
  planet: "guru" | "shukra";
  kind: "asta" | "udaya";
  ad: string;
  bsMonth: number;
  bsDay: number;
  time: string;
};

const STRONG_BIBAHA = new Set([3, 4, 11, 12, 14, 16, 20, 25, 26]);
const STRONG_BRATA = new Set([3, 4, 7, 12, 13, 14, 16, 20, 21, 25, 26]);
const yearCache = new Map<string, YearMuhurat>();

export type YearMuhurat = {
  bsYear: number;
  guru: CombustionEvent[];
  shukra: CombustionEvent[];
  bibaha: MuhuratRow[];
  bratabandha: MuhuratRow[];
  selectedBibaha: LaganDay;
  selectedBratabandha: LaganDay;
  adhika: boolean;
};

function combustAt(date: Date, planet: "guru" | "shukra") {
  const positions = grahaPositions(date);
  const sun = positions.find((item) => item.id === "surya");
  const body = positions.find((item) => item.id === planet);
  if (!sun || !body) return false;
  const orb = planet === "guru" ? 11 : body.retrograde ? 7 : 7.5;
  return separation(body.sidereal, sun.sidereal) <= orb;
}

function combustionEvents(place: Place, start: Date, end: Date, planet: "guru" | "shukra"): CombustionEvent[] {
  const events: CombustionEvent[] = [];
  let previous = combustAt(start, planet);
  for (let time = start.getTime() + 6 * 60 * 60 * 1000; time <= end.getTime(); time += 6 * 60 * 60 * 1000) {
    const current = combustAt(new Date(time), planet);
    if (current !== previous) {
      let lo = time - 6 * 60 * 60 * 1000;
      let hi = time;
      for (let i = 0; i < 20; i += 1) {
        const mid = (lo + hi) / 2;
        if (combustAt(new Date(mid), planet) === previous) lo = mid;
        else hi = mid;
      }
      const when = new Date(hi);
      const ad = localDate(when, place.timeZone);
      const bs = adToBs(ad);
      const clock = formatLocal(when, place.timeZone).split(",").pop()?.trim() ?? "";
      events.push({ planet, kind: current ? "asta" : "udaya", ad, bsMonth: bs.month, bsDay: bs.day, time: clock });
      previous = current;
    } else {
      previous = current;
    }
  }
  return events;
}

function bestLagna(place: Place, day: string, kind: LaganKind) {
  return scanDay(day, place, kind)?.lagna ?? 1;
}

function gradeFor(day: string, place: Place, kind: LaganKind): MuhuratGrade {
  const hit = scanDay(day, place, kind);
  if (!hit) return "kanishtham";
  const vara = weekdayIndex(day);
  let score = 0;
  if ([2, 3, 5, 7, 10, 11, 13].includes(hit.tithi)) score += 2;
  else score += 1;
  if ((kind === "bibaha" ? STRONG_BIBAHA : STRONG_BRATA).has(hit.nak)) score += 2;
  else score += 1;
  if ([1, 3, 4, 5].includes(vara)) score += 2;
  else if (vara === 0) score += 1;
  if (!hit.clean || hit.badYoga || vara === 2 || vara === 6) return score >= 5 ? "madhyam" : "kanishtham";
  if (score >= 6) return "shubham";
  if (score >= 4) return "madhyam";
  return "kanishtham";
}

function rowFor(day: string, place: Place, kind: LaganKind): MuhuratRow {
  const bs = adToBs(day);
  const month = new Date(`${day}T12:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return {
    ad: day,
    bsMonth: bs.month,
    bsDay: bs.day,
    gregorian: `${month} ${Number(day.slice(8))}`,
    vara: weekdayIndex(day),
    lagna: bestLagna(place, day, kind),
    grade: gradeFor(day, place, kind),
  };
}

export function yearMuhurat(day: string, place: Place): YearMuhurat {
  const bs = adToBs(day);
  const key = `${place.id}:${bs.year}`;
  const cached = yearCache.get(key);
  const selectedBibaha = laganForDay(day, place, "bibaha");
  const selectedBratabandha = laganForDay(day, place, "bratabandha");
  if (cached) return { ...cached, selectedBibaha, selectedBratabandha };

  const first = bsToAd(bs.year, 1, 1);
  const last = bsToAd(bs.year, 12, bsMonthLength(bs.year, 12));
  const start = sunriseCached(place, first);
  const end = sunriseCached(place, last);
  const bibaha: MuhuratRow[] = [];
  const bratabandha: MuhuratRow[] = [];
  let adhika = false;
  for (let cursor = first; cursor <= last; cursor = addDaysSafe(cursor)) {
    if (cursor === first || cursor.endsWith("-01") || cursor.endsWith("-15")) {
      if (isAdhikaMasa(place, cursor)) adhika = true;
    }
    if (laganForDay(cursor, place, "bibaha").ok) bibaha.push(rowFor(cursor, place, "bibaha"));
    if (laganForDay(cursor, place, "bratabandha").ok) bratabandha.push(rowFor(cursor, place, "bratabandha"));
  }
  const result: YearMuhurat = {
    bsYear: bs.year,
    guru: combustionEvents(place, start, end, "guru"),
    shukra: combustionEvents(place, start, end, "shukra"),
    bibaha,
    bratabandha,
    selectedBibaha,
    selectedBratabandha,
    adhika,
  };
  yearCache.set(key, result);
  return result;
}

function addDaysSafe(day: string) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function monthBlockReason(day: string, kind: LaganKind) {
  const month = adToBs(day).month;
  if (CHAUMASA.has(month)) return { en: "Chaumasa", ne: "चौमासा" };
  if (kind === "bratabandha" && !BRATABANDHA_MONTHS.has(month)) return { en: "Dakshinayana", ne: "दक्षिणायन" };
  if (kind === "bibaha" && month === 9) return { en: "Poush, Kharmas", ne: "पुस, खरमास" };
  if (kind === "bibaha" && month === 12) return { en: "Chaitra", ne: "चैत" };
  return null;
}
