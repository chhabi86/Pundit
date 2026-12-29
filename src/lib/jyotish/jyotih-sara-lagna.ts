import * as Astronomy from "astronomy-engine";
import { addDays, formatLocal, localDate } from "../localtime";
import type { Place } from "../places";
import { RASHIS } from "../rashis";
import { norm360 } from "./constants";
import { lahiriAyanamsa, lagnaSidereal, sunriseAt, sunsetAt, sunMoonSidereal } from "./ephemeris";

export type UdayaStep = {
  rashi: number;
  roman: string;
  ne: string;
  udayaPala: number;
  subtracted: boolean;
};

export type LagnaWorking = {
  method: "oblique-ascension";
  night: boolean;
  sunriseLocal: string;
  sunsetLocal: string;
  ishtaStartLocal: string;
  ishtaPala: number;
  ishtaGhadi: number;
  ishtaPalaPart: number;
  sayanaSun: number;
  bhogyamsha: number;
  bhogyaPala: number;
  udayaPala: number[];
  steps: UdayaStep[];
  remainderPala: number;
  sayanaLagna: number;
  ayanamsa: number;
  lagna: number;
  exactLagna: number;
};

export type LagnaSpan = {
  rashi: number;
  roman: string;
  ne: string;
  startUtc: string;
  endUtc: string;
  startLocal: string;
  endLocal: string;
  startGhadi: number;
  startPala: number;
  endGhadi: number;
  endPala: number;
  birth: boolean;
};

export type LagnaBoundary = {
  fromRashi: number;
  toRashi: number;
  fromRoman: string;
  toRoman: string;
  fromNe: string;
  toNe: string;
  bookLocal: string;
  exactLocal: string;
};

function dms(value: number) {
  const total = Math.round(norm360(value) * 3600);
  const deg = Math.floor(total / 3600) % 360;
  const min = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return `${deg}°${String(min).padStart(2, "0")}′${String(sec).padStart(2, "0")}″`;
}

export function formatLagna(sidereal: number) {
  const rashi = Math.floor(norm360(sidereal) / 30);
  const degree = norm360(sidereal) % 30;
  return { rashi, degree, text: `${RASHIS[rashi].roman} ${dms(degree)}`, textNe: `${RASHIS[rashi].ne} ${dms(degree)}` };
}

/** Oblique ascension of a sayana longitude, in degrees. */
function obliqueAscension(longitude: number, latitude: number, obliquity: number) {
  const lon = (longitude * Math.PI) / 180;
  const lat = (Math.max(-66, Math.min(66, latitude)) * Math.PI) / 180;
  const eps = (obliquity * Math.PI) / 180;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lon));
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lon), Math.cos(lon));
  const ad = Math.asin(Math.max(-1, Math.min(1, Math.tan(lat) * Math.tan(dec))));
  return norm360(((ra - ad) * 180) / Math.PI);
}

/**
 * Swadeshodaya for each 30° sayana sign at this latitude.
 * Rising time is the oblique-ascension span of the sign, scaled so 360° = 3600 pala.
 * This is the location form of Lankodaya ± charakhanda, and it works for any latitude within the polar circles.
 */
export function swadeshodayaPala(latitude: number, obliquity: number) {
  return Array.from({ length: 12 }, (_, index) => {
    let span = obliqueAscension((index + 1) * 30, latitude, obliquity) - obliqueAscension(index * 30, latitude, obliquity);
    if (span < 0) span += 360;
    return span * 10;
  });
}

function palaParts(pala: number) {
  const total = Math.max(0, pala);
  return { ghadi: Math.floor(total / 60), pala: total % 60 };
}

export function jyotihSaraLagna(when: Date, place: Place, day: string): LagnaWorking {
  const sunrise = sunriseAt(place, day);
  const sunset = sunsetAt(place, day);
  const previousSunset = sunsetAt(place, addDays(day, -1));
  const night = when < sunrise || when >= sunset;
  const ishtaStart = when < sunrise ? previousSunset : night ? sunset : sunrise;
  const ayanamsa = lahiriAyanamsa(when);
  const siderealSun = sunMoonSidereal(when).sun;
  const sayanaSun = norm360(siderealSun + ayanamsa + (night ? 180 : 0));
  const obliquity = Astronomy.e_tilt(Astronomy.MakeTime(when)).tobl;
  const udayaPala = swadeshodayaPala(place.latitude, obliquity);
  const sunRashi = Math.floor(sayanaSun / 30);
  const sunDegree = sayanaSun % 30;
  const bhogyamsha = 30 - sunDegree;
  const bhogyaPala = (bhogyamsha * udayaPala[sunRashi]) / 30;
  const ishtaPala = Math.max(0, (when.getTime() - ishtaStart.getTime()) / 24000);
  const steps: UdayaStep[] = [];
  let remainder = ishtaPala;
  let lagnaRashi = sunRashi;
  let sayanaLagna = sayanaSun;

  if (remainder < bhogyaPala) {
    sayanaLagna = norm360(sayanaSun + (remainder * 30) / udayaPala[sunRashi]);
    steps.push({ rashi: sunRashi, roman: RASHIS[sunRashi].roman, ne: RASHIS[sunRashi].ne, udayaPala: udayaPala[sunRashi], subtracted: false });
  } else {
    remainder -= bhogyaPala;
    steps.push({ rashi: sunRashi, roman: RASHIS[sunRashi].roman, ne: RASHIS[sunRashi].ne, udayaPala: bhogyaPala, subtracted: true });
    lagnaRashi = (sunRashi + 1) % 12;
    while (remainder >= udayaPala[lagnaRashi]) {
      steps.push({ rashi: lagnaRashi, roman: RASHIS[lagnaRashi].roman, ne: RASHIS[lagnaRashi].ne, udayaPala: udayaPala[lagnaRashi], subtracted: true });
      remainder -= udayaPala[lagnaRashi];
      lagnaRashi = (lagnaRashi + 1) % 12;
    }
    steps.push({ rashi: lagnaRashi, roman: RASHIS[lagnaRashi].roman, ne: RASHIS[lagnaRashi].ne, udayaPala: udayaPala[lagnaRashi], subtracted: false });
    sayanaLagna = norm360(lagnaRashi * 30 + (remainder * 30) / udayaPala[lagnaRashi]);
  }

  const lagna = norm360(sayanaLagna - ayanamsa);
  const ishta = palaParts(ishtaPala);
  return {
    method: "oblique-ascension",
    night,
    sunriseLocal: formatLocal(sunrise, place.timeZone),
    sunsetLocal: formatLocal(sunset, place.timeZone),
    ishtaStartLocal: formatLocal(ishtaStart, place.timeZone),
    ishtaPala,
    ishtaGhadi: ishta.ghadi,
    ishtaPalaPart: ishta.pala,
    sayanaSun,
    bhogyamsha,
    bhogyaPala,
    udayaPala,
    steps,
    remainderPala: remainder,
    sayanaLagna,
    ayanamsa,
    lagna,
    exactLagna: lagnaSidereal(when, place.latitude, place.longitude),
  };
}

function bookLagnaAt(when: Date, place: Place) {
  return jyotihSaraLagna(when, place, localDate(when, place.timeZone)).lagna;
}

function rashiAt(when: Date, place: Place, exact: boolean) {
  const lagna = exact ? lagnaSidereal(when, place.latitude, place.longitude) : bookLagnaAt(when, place);
  return Math.floor(lagna / 30);
}

function findRashiChange(place: Place, start: Date, end: Date, rashi: number, exact: boolean) {
  let lo = start.getTime();
  let hi = end.getTime();
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (rashiAt(new Date(mid), place, exact) === rashi) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function ghadiParts(sunrise: Date, event: Date) {
  const totalPala = Math.max(0, Math.floor((event.getTime() - sunrise.getTime()) / 24000));
  return { ghadi: Math.floor(totalPala / 60), pala: totalPala % 60 };
}

export function dayLagnaTable(place: Place, day: string, birth: Date): LagnaSpan[] {
  const sunrise = sunriseAt(place, day);
  const nextSunrise = sunriseAt(place, addDays(day, 1));
  const rows: LagnaSpan[] = [];
  let cursor = sunrise;
  let rashi = rashiAt(cursor, place, false);
  while (cursor.getTime() < nextSunrise.getTime() && rows.length < 14) {
    let probe = new Date(Math.min(cursor.getTime() + 20 * 60 * 1000, nextSunrise.getTime()));
    while (probe.getTime() < nextSunrise.getTime() && rashiAt(probe, place, false) === rashi) {
      probe = new Date(Math.min(probe.getTime() + 20 * 60 * 1000, nextSunrise.getTime()));
    }
    const end = rashiAt(probe, place, false) === rashi ? nextSunrise : findRashiChange(place, cursor, probe, rashi, false);
    const startParts = ghadiParts(sunrise, cursor);
    const endParts = ghadiParts(sunrise, end);
    rows.push({
      rashi,
      roman: RASHIS[rashi].roman,
      ne: RASHIS[rashi].ne,
      startUtc: cursor.toISOString(),
      endUtc: end.toISOString(),
      startLocal: formatLocal(cursor, place.timeZone),
      endLocal: formatLocal(end, place.timeZone),
      startGhadi: startParts.ghadi,
      startPala: startParts.pala,
      endGhadi: endParts.ghadi,
      endPala: endParts.pala,
      birth: birth.getTime() >= cursor.getTime() && birth.getTime() < end.getTime(),
    });
    if (end.getTime() >= nextSunrise.getTime()) break;
    cursor = end;
    rashi = (rashi + 1) % 12;
  }
  return rows;
}

export function lagnaBoundary(when: Date, place: Place, lagna: number): LagnaBoundary | null {
  const degree = lagna % 30;
  if (degree >= 1 && degree <= 29) return null;
  const rashi = Math.floor(lagna / 30);
  const forward = degree > 29;
  const fromRashi = forward ? rashi : (rashi + 11) % 12;
  const toRashi = forward ? (rashi + 1) % 12 : rashi;
  const windowStart = new Date(when.getTime() - 3 * 60 * 60 * 1000);
  const windowEnd = new Date(when.getTime() + 3 * 60 * 60 * 1000);
  const bookAt = findRashiChange(place, windowStart, windowEnd, fromRashi, false);
  const exactAt = findRashiChange(place, windowStart, windowEnd, fromRashi, true);
  return {
    fromRashi,
    toRashi,
    fromRoman: RASHIS[fromRashi].roman,
    toRoman: RASHIS[toRashi].roman,
    fromNe: RASHIS[fromRashi].ne,
    toNe: RASHIS[toRashi].ne,
    bookLocal: formatLocal(bookAt, place.timeZone),
    exactLocal: formatLocal(exactAt, place.timeZone),
  };
}
