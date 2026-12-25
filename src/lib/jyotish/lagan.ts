import type { Place } from "../places";
import { weekdayIndex } from "../localtime";
import { nakshatraIndex, norm360, rashiIndex } from "./constants";
import { grahaPositions, sunriseAt } from "./ephemeris";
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

function isAdhikaMasa(place: Place, day: string) {
  const key = `${place.id}:${day}`;
  const cached = adhikaCache.get(key);
  if (cached !== undefined) return cached;
  const sunrise = sunriseAt(place, day);
  const previous = findNewMoon(sunrise, -1);
  const next = findNewMoon(new Date(previous.getTime() + 36 * 60 * 60 * 1000), 1);
  const startRashi = rashiIndex(sunMoon(previous).sun);
  const endRashi = rashiIndex(sunMoon(new Date(next.getTime() - 60 * 60 * 1000)).sun);
  const adhika = startRashi === endRashi;
  adhikaCache.set(key, adhika);
  return adhika;
}

function tithiNumber(index: number) {
  if (index === 14) return 15;
  if (index === 29) return 30;
  return (index % 15) + 1;
}

export function laganForDay(day: string, place: Place, kind: LaganKind): LaganDay {
  const bs = adToBs(day);
  const sunrise = sunriseAt(place, day);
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
  if (isAdhikaMasa(place, day)) return fail("Adhika masa", "अधिक मास");
  if (number === 4 || number === 9 || number === 14) return fail("Rikta tithi", "रिक्ता तिथि");
  if (number === 15) return fail(tithi < 15 ? "Purnima" : "Amavasya", tithi < 15 ? "पूर्णिमा" : "औंसी");
  if (karana !== 0 && karana < 57 && (karana - 1) % 7 === 6) return fail("Vishti karana", "विष्टि करण");
  if (BAD_YOGA.has(yoga)) return fail("Inauspicious yoga", "अशुभ योग");

  if (kind === "bibaha") {
    if (!BIBAHA_MONTHS.has(bs.month)) {
      if (bs.month === 9) return fail("Poush, Kharmas", "पुस, खरमास");
      if (bs.month === 12) return fail("Chaitra", "चैत");
      return fail("Not a marriage month", "विवाहको महिना होइन");
    }
    if (!BIBAHA_TITHI.has(number)) return fail("Tithi is not used for marriage", "विवाहका लागि यो तिथि होइन");
    if (!BIBAHA_NAK.has(nak)) return fail("Nakshatra is not used for marriage", "विवाहका लागि यो नक्षत्र होइन");
    if (vara === 2 || vara === 6) return fail("Tuesday and Saturday are avoided", "मंगलबार र शनिबार छाडिन्छ");
  } else {
    if (!BRATABANDHA_MONTHS.has(bs.month)) return fail("Dakshinayana", "दक्षिणायन");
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

export function monthBlockReason(day: string, kind: LaganKind) {
  const month = adToBs(day).month;
  if (CHAUMASA.has(month)) return { en: "Chaumasa", ne: "चौमासा" };
  if (kind === "bratabandha" && !BRATABANDHA_MONTHS.has(month)) return { en: "Dakshinayana", ne: "दक्षिणायन" };
  if (kind === "bibaha" && month === 9) return { en: "Poush, Kharmas", ne: "पुस, खरमास" };
  if (kind === "bibaha" && month === 12) return { en: "Chaitra", ne: "चैत" };
  return null;
}
