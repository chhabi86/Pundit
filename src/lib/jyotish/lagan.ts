import type { Place } from "../places";
import { formatLocal, localDate, weekdayIndex } from "../localtime";
import { nakshatraIndex, norm360, rashiIndex } from "./constants";
import { grahaPositions, lagnaSidereal, sunriseAt, sunsetAt } from "./ephemeris";
import { adToBs, bsMonthLength, bsToAd } from "./sambat";

export type LaganKind = "bibaha" | "bratabandha";

export type LaganDay = {
  ad: string;
  bsDay: number;
  ok: boolean;
  reasonEn: string;
  reasonNe: string;
};

const BIBAHA_MONTHS = new Set([1, 2, 3, 8, 10, 11]);
const BRATABANDHA_MONTHS = new Set([10, 11, 12, 1, 2, 3]);
const CHAUMASA = new Set([4, 5, 6, 7]);
const BIBAHA_NAK = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);
const BRATA_NAK = new Set([0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26]);
const BIBAHA_TITHI = new Set([2, 3, 5, 7, 8, 10, 11, 13]);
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

export function laganForDay(day: string, place: Place, kind: LaganKind): LaganDay {
  const bs = adToBs(day);
  const sunrise = sunriseCached(place, day);
  const positions = grahaPositions(sunrise);
  const sun = positions.find((item) => item.id === "surya");
  const moon = positions.find((item) => item.id === "chandra");
  const guru = positions.find((item) => item.id === "guru");
  const shukra = positions.find((item) => item.id === "shukra");
  if (!sun || !moon || !guru || !shukra) throw new Error("Missing graha");

  const fail = (reasonEn: string, reasonNe: string): LaganDay => ({ ad: day, bsDay: bs.day, ok: false, reasonEn, reasonNe });
  const tithi = Math.floor(norm360(moon.sidereal - sun.sidereal) / 12);
  const number = tithiNumber(tithi);
  const nak = nakshatraIndex(moon.sidereal);
  const yoga = Math.floor(norm360(sun.sidereal + moon.sidereal) / (360 / 27));
  const karana = Math.floor(norm360(moon.sidereal - sun.sidereal) / 6);
  const vara = weekdayIndex(day);
  const guruOrb = separation(guru.sidereal, sun.sidereal);
  const shukraOrb = separation(shukra.sidereal, sun.sidereal);
  const shukraLimit = shukra.retrograde ? 8 : 10;

  if (guruOrb <= 11) return fail("Jupiter is combust", "गुरु अस्त");
  if (shukraOrb <= shukraLimit) return fail("Venus is combust", "शुक्र अस्त");
  if (CHAUMASA.has(bs.month)) return fail("Chaumasa", "चौमासा");
  if (kind === "bibaha" && !BIBAHA_MONTHS.has(bs.month)) {
    if (bs.month === 9) return fail("Poush, Kharmas", "पुस, खरमास");
    if (bs.month === 12) return fail("Chaitra", "चैत");
    return fail("Not a marriage month", "विवाहको महिना होइन");
  }
  if (kind === "bratabandha" && !BRATABANDHA_MONTHS.has(bs.month)) return fail("Dakshinayana", "दक्षिणायन");
  if (isAdhikaMasa(place, day)) return fail("Adhika masa", "अधिक मास");
  if (number === 4 || number === 9 || number === 14) return fail("Rikta tithi", "रिक्ता तिथि");
  if (number === 15) return fail(tithi < 15 ? "Purnima" : "Amavasya", tithi < 15 ? "पूर्णिमा" : "औंसी");
  if (karana !== 0 && karana < 57 && (karana - 1) % 7 === 6) return fail("Vishti karana", "विष्टि करण");
  if (BAD_YOGA.has(yoga)) return fail("Inauspicious yoga", "अशुभ योग");

  if (kind === "bibaha") {
    if (!BIBAHA_TITHI.has(number)) return fail("Tithi is not used for marriage", "विवाहका लागि यो तिथि होइन");
    if (!BIBAHA_NAK.has(nak)) return fail("Nakshatra is not used for marriage", "विवाहका लागि यो नक्षत्र होइन");
    if (vara === 2 || vara === 6) return fail("Tuesday and Saturday are avoided", "मंगलबार र शनिबार छाडिन्छ");
  } else {
    if (number === 8) return fail("Ashtami", "अष्टमी");
    if (tithi >= 15 && (number === 14 || number === 15)) return fail("Krishna Chaturdashi or Amavasya", "कृष्ण चतुर्दशी वा औंसी");
    if (!BRATA_NAK.has(nak)) return fail("Nakshatra is not used for bratabandha", "व्रतबन्धका लागि यो नक्षत्र होइन");
    if (vara === 2 || vara === 6) return fail("Tuesday and Saturday are avoided", "मंगलबार र शनिबार छाडिन्छ");
  }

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
const BIBAHA_LAGNA = new Set([1, 2, 3, 5, 6, 8, 11]);
const BRATA_LAGNA = new Set([1, 2, 3, 4, 5, 6, 8, 11]);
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
  const orb = planet === "guru" ? 11 : body.retrograde ? 8 : 10;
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

function scoreLagna(place: Place, when: Date, kind: LaganKind) {
  const lagna = Math.floor(lagnaSidereal(when, place.latitude, place.longitude) / 30);
  const preferred = kind === "bibaha" ? BIBAHA_LAGNA : BRATA_LAGNA;
  let score = preferred.has(lagna) ? 2 : 0;
  for (const graha of grahaPositions(when)) {
    const house = ((graha.rashi - lagna + 12) % 12) + 1;
    const malefic = ["surya", "mangal", "shani", "rahu", "ketu"].includes(graha.id);
    const benefic = ["guru", "shukra", "budha", "chandra"].includes(graha.id);
    if (malefic && (house === 1 || house === 8)) score -= 2;
    if (kind === "bibaha" && malefic && house === 7) score -= 2;
    if (benefic && [1, 4, 7, 10].includes(house)) score += 1;
  }
  return { lagna: lagna + 1, score };
}

function bestLagna(place: Place, day: string, kind: LaganKind) {
  const start = sunriseCached(place, day);
  const end = sunsetAt(place, day);
  let best = scoreLagna(place, start, kind);
  for (let time = start.getTime() + 40 * 60 * 1000; time <= end.getTime(); time += 40 * 60 * 1000) {
    const next = scoreLagna(place, new Date(time), kind);
    if (next.score > best.score) best = next;
  }
  return best.lagna;
}

function gradeFor(day: string, place: Place, kind: LaganKind): MuhuratGrade {
  const sunrise = sunriseCached(place, day);
  const positions = grahaPositions(sunrise);
  const sun = positions.find((item) => item.id === "surya");
  const moon = positions.find((item) => item.id === "chandra");
  if (!sun || !moon) return "kanishtham";
  const tithi = tithiNumber(Math.floor(norm360(moon.sidereal - sun.sidereal) / 12));
  const nak = nakshatraIndex(moon.sidereal);
  const vara = weekdayIndex(day);
  let score = 0;
  if ([2, 3, 5, 7, 10, 11, 13].includes(tithi)) score += 2;
  else score += 1;
  if ((kind === "bibaha" ? STRONG_BIBAHA : STRONG_BRATA).has(nak)) score += 2;
  else score += 1;
  if ([1, 3, 4, 5].includes(vara)) score += 2;
  else if (vara === 0) score += 1;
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
