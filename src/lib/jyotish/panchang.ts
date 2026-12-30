import { formatLocal } from "../localtime";
import type { Place } from "../places";
import { RASHIS } from "../rashis";
import {
  GRAHA_EN,
  GRAHA_NE,
  KARANA_MOVABLE,
  KARANA_MOVABLE_NE,
  NAKSHATRAS,
  PADA_SYLLABLES,
  PADA_SYLLABLES_NE,
  TITHI_EN,
  TITHI_NE,
  VARA_EN,
  VARA_NE,
  YOGA_EN,
  YOGA_NE,
  nakshatraIndex,
  norm360,
  padaIndex,
  rashiIndex,
} from "./constants";
import {
  grahaPositions,
  lahiriAyanamsa,
  moonriseAt,
  moonsetAt,
  sunriseAt,
  sunsetAt,
  sunMoonSidereal,
} from "./ephemeris";
import { adToBs, formatBs, neDigits, nepalSambat, purnimantaMonthAt, shakaDate } from "./sambat";
import { festivalsForDay } from "./festivals";
import { hindiFestival, hindiFestivals } from "./hindi-festivals";
import { observancesOnDay, patroFestivalNames } from "./major-festivals";

export type GhadiPala = { ghadi: number; pala: number };

export type Panchang = {
  day: string;
  placeId: string;
  timeZone: string;
  sunriseNpt: string;
  sunsetLocal: string;
  moonriseLocal: string;
  moonsetLocal: string;
  dinaman: string;
  ayanamsa: number;
  varaEn: string;
  varaNe: string;
  pakshaEn: string;
  pakshaNe: string;
  tithiEn: string;
  tithiNe: string;
  tithiEndsNpt: string;
  tithiEndsGhadi: string;
  nakshatraEn: string;
  nakshatraNe: string;
  nakshatraPada: number;
  nakshatraEndsNpt: string;
  nakshatraEndsGhadi: string;
  yogaEn: string;
  yogaNe: string;
  yogaEndsNpt: string;
  yogaEndsGhadi: string;
  karanaEn: string;
  karanaNe: string;
  karanaEndsNpt: string;
  karanaEndsGhadi: string;
  moonRashiEn: string;
  moonRashiNe: string;
  moonRashiRoman: string;
  moonRashiEndsNpt: string;
  moonRashiEndsGhadi: string;
  sunRashiEn: string;
  sunRashiNe: string;
  moonNamakshar: string;
  moonNamaksharNe: string;
  sunSidereal: number;
  moonSidereal: number;
  bsEn: string;
  bsNe: string;
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  shakaEn: string;
  shakaNe: string;
  nepalSambatEn: string;
  nepalSambatNe: string;
  lunarMonthEn: string;
  lunarMonthNe: string;
  festivalsEn: string[];
  festivalsNe: string[];
  festivalsHi: string[];
  festivalBadgeEn: string;
  festivalBadgeNe: string;
  festivalBadgeHi: string;
  rahuEn: string;
  yamagandaEn: string;
  gulikaEn: string;
  abhijitEn: string;
  grahas: { id: string; nameEn: string; nameNe: string; rashiEn: string; rashiNe: string; degree: number; retrograde: boolean }[];
};

const cache = new Map<string, Panchang>();

function sunMoon(date: Date) {
  return sunMoonSidereal(date);
}

function tithiIndex(date: Date): number {
  const { sun, moon } = sunMoon(date);
  return Math.floor(norm360(moon - sun) / 12);
}

/** Same tithi index the Patro panel uses at an instant. */
export function tithiAt(date: Date): number {
  return tithiIndex(date);
}

/** Instant the tithi current at `start` ends, using the Patro search. */
export function tithiEndAfter(start: Date): Date {
  return findEnd(start, tithiIndex);
}

function yogaIndex(date: Date): number {
  const { sun, moon } = sunMoon(date);
  return Math.floor(norm360(sun + moon) / (360 / 27));
}

function karanaIndex(date: Date): number {
  const { sun, moon } = sunMoon(date);
  return Math.floor(norm360(moon - sun) / 6);
}

function karanaName(index: number): { en: string; ne: string } {
  if (index === 0) return { en: "Kimstughna", ne: "किंस्तुघ्न" };
  if (index === 57) return { en: "Shakuni", ne: "शकुनि" };
  if (index === 58) return { en: "Chatushpada", ne: "चतुष्पाद" };
  if (index === 59) return { en: "Naga", ne: "नाग" };
  const movable = (index - 1) % 7;
  return { en: KARANA_MOVABLE[movable], ne: KARANA_MOVABLE_NE[movable] };
}

function findEnd(start: Date, indexAt: (date: Date) => number): Date {
  const initial = indexAt(start);
  let lo = start.getTime();
  let hi = lo + 36 * 60 * 60 * 1000;
  while (indexAt(new Date(hi)) === initial && hi - lo < 3 * 24 * 60 * 60 * 1000) {
    hi += 12 * 60 * 60 * 1000;
  }
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (indexAt(new Date(mid)) === initial) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

/** Sunrise tithi and the instant it ends, using the same search as the Patro panel. */
export function sunriseTithiEnd(day: string, place: Place) {
  const sunrise = sunriseAt(place, day);
  const tithi = tithiIndex(sunrise);
  return { sunrise, tithi, end: findEnd(sunrise, tithiIndex) };
}

/** Split a pala count so pala stays 0–59 and any extra pala carries into ghadi. */
export function ghadiPalaFromTotal(totalPala: number): GhadiPala {
  const whole = Math.max(0, Math.floor(totalPala));
  return { ghadi: Math.floor(whole / 60), pala: whole % 60 };
}

/** Round a fractional pala count, then carry, so a displayed pala is never 60. */
export function roundedGhadiPala(totalPala: number): GhadiPala {
  return ghadiPalaFromTotal(Math.round(Math.max(0, totalPala)));
}

/** One ghadi is 24 minutes and one pala is 24 seconds, counted from local sunrise. */
export function ghadiPala(sunrise: Date, event: Date): GhadiPala {
  const seconds = Math.max(0, (event.getTime() - sunrise.getTime()) / 1000);
  return ghadiPalaFromTotal(seconds / 24);
}

function ghadiLabel(sunrise: Date, event: Date): string {
  const value = ghadiPala(sunrise, event);
  return `${value.ghadi} ghadi ${value.pala} pala`;
}

function durationLabel(start: Date, end: Date): string {
  const minutes = Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}

function partWindow(sunrise: Date, sunset: Date, part: number, timeZone: string): string {
  const span = (sunset.getTime() - sunrise.getTime()) / 8;
  const start = new Date(sunrise.getTime() + (part - 1) * span);
  const end = new Date(start.getTime() + span);
  return `${formatLocal(start, timeZone)} – ${formatLocal(end, timeZone)}`;
}

const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];

export function panchangForDay(day: string, place: Place): Panchang {
  const key = `${place.id}:${day}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const sunrise = sunriseAt(place, day);
  const sunset = sunsetAt(place, day);
  const { sun, moon } = sunMoon(sunrise);
  const tithi = tithiIndex(sunrise);
  const nak = nakshatraIndex(moon);
  const pada = padaIndex(moon);
  const yoga = yogaIndex(sunrise);
  const karana = karanaIndex(sunrise);
  const moonRashi = rashiIndex(moon);
  const varaIndex = new Date(`${day}T12:00:00Z`).getUTCDay();
  const karanaLabel = karanaName(karana);
  const pakshaEn = tithi < 15 ? "Shukla" : "Krishna";
  const pakshaNe = tithi < 15 ? "शुक्ल" : "कृष्ण";
  const rashi = RASHIS[moonRashi];
  const sunRashi = RASHIS[rashiIndex(sun)];
  const tithiEnd = findEnd(sunrise, tithiIndex);
  const nakEnd = findEnd(sunrise, (date) => nakshatraIndex(sunMoon(date).moon));
  const yogaEnd = findEnd(sunrise, yogaIndex);
  const karanaEnd = findEnd(sunrise, karanaIndex);
  const moonEnd = findEnd(sunrise, (date) => rashiIndex(sunMoon(date).moon));
  const bs = adToBs(day);
  const shaka = shakaDate(day);
  const ns = nepalSambat(place, day);
  const lunar = purnimantaMonthAt(place, day);
  const nextSunrise = sunriseAt(place, addOne(day));
  const feast = festivalsForDay({
    day,
    tithi,
    lunarMonthEn: lunar.lunarEn,
    varaIndex,
    sunRashiNow: rashiIndex(sun),
    sunRashiNext: rashiIndex(sunMoon(nextSunrise).sun),
    bsMonth: bs.month,
    bsDay: bs.day,
    tithiShortEn: TITHI_EN[tithi],
    tithiShortNe: TITHI_NE[tithi],
  });
  const owned = patroFestivalNames();
  feast.en = feast.en.filter((name) => !owned.some(([en]) => en === name));
  feast.ne = feast.ne.filter((name) => !owned.some(([, ne]) => ne === name));
  for (const [en, ne] of observancesOnDay(place, day)) {
    if (!feast.en.includes(en)) feast.en.push(en);
    if (!feast.ne.includes(ne)) feast.ne.push(ne);
  }
  const moonrise = moonriseAt(place, day);
  const moonset = moonsetAt(place, day);
  const positions = grahaPositions(sunrise);
  const zone = place.timeZone;

  const result: Panchang = {
    day,
    placeId: place.id,
    timeZone: zone,
    sunriseNpt: formatLocal(sunrise, zone),
    sunsetLocal: formatLocal(sunset, zone),
    moonriseLocal: moonrise ? formatLocal(moonrise, zone) : "—",
    moonsetLocal: moonset ? formatLocal(moonset, zone) : "—",
    dinaman: durationLabel(sunrise, sunset),
    ayanamsa: lahiriAyanamsa(sunrise),
    varaEn: VARA_EN[varaIndex] ?? "",
    varaNe: VARA_NE[varaIndex] ?? "",
    pakshaEn,
    pakshaNe,
    tithiEn: `${pakshaEn} ${TITHI_EN[tithi]}`,
    tithiNe: `${pakshaNe} ${TITHI_NE[tithi]}`,
    tithiEndsNpt: formatLocal(tithiEnd, zone),
    tithiEndsGhadi: ghadiLabel(sunrise, tithiEnd),
    nakshatraEn: NAKSHATRAS[nak].en,
    nakshatraNe: NAKSHATRAS[nak].ne,
    nakshatraPada: pada + 1,
    nakshatraEndsNpt: formatLocal(nakEnd, zone),
    nakshatraEndsGhadi: ghadiLabel(sunrise, nakEnd),
    yogaEn: YOGA_EN[yoga],
    yogaNe: YOGA_NE[yoga],
    yogaEndsNpt: formatLocal(yogaEnd, zone),
    yogaEndsGhadi: ghadiLabel(sunrise, yogaEnd),
    karanaEn: karanaLabel.en,
    karanaNe: karanaLabel.ne,
    karanaEndsNpt: formatLocal(karanaEnd, zone),
    karanaEndsGhadi: ghadiLabel(sunrise, karanaEnd),
    moonRashiEn: rashi.en,
    moonRashiNe: rashi.ne,
    moonRashiRoman: rashi.roman,
    moonRashiEndsNpt: formatLocal(moonEnd, zone),
    moonRashiEndsGhadi: ghadiLabel(sunrise, moonEnd),
    sunRashiEn: sunRashi.en,
    sunRashiNe: sunRashi.ne,
    moonNamakshar: PADA_SYLLABLES[nak][pada],
    moonNamaksharNe: PADA_SYLLABLES_NE[nak][pada],
    sunSidereal: sun,
    moonSidereal: moon,
    bsEn: formatBs(bs, "en"),
    bsNe: formatBs(bs, "ne"),
    bsYear: bs.year,
    bsMonth: bs.month,
    bsDay: bs.day,
    shakaEn: `${shaka.day} ${shaka.monthEn} ${shaka.year}`,
    shakaNe: neDigits(`${shaka.day} ${shaka.monthNe} ${shaka.year}`),
    nepalSambatEn: `${ns.year} ${ns.monthEn} ${ns.pakshaEn} ${ns.tithiNumber}`,
    nepalSambatNe: neDigits(`${ns.year} ${ns.monthNe} ${ns.pakshaNe} ${ns.tithiNumber}`),
    lunarMonthEn: lunar.lunarEn,
    lunarMonthNe: lunar.lunarNe,
    festivalsEn: feast.en,
    festivalsNe: feast.ne,
    festivalsHi: hindiFestivals(feast.ne),
    festivalBadgeEn: feast.badgeEn,
    festivalBadgeNe: feast.badgeNe,
    festivalBadgeHi: hindiFestival(feast.badgeNe),
    rahuEn: partWindow(sunrise, sunset, RAHU[varaIndex], zone),
    yamagandaEn: partWindow(sunrise, sunset, YAMA[varaIndex], zone),
    gulikaEn: partWindow(sunrise, sunset, GULIKA[varaIndex], zone),
    abhijitEn: abhijitWindow(sunrise, sunset, zone),
    grahas: positions.map((graha) => ({
      id: graha.id,
      nameEn: GRAHA_EN[graha.id],
      nameNe: GRAHA_NE[graha.id],
      rashiEn: RASHIS[graha.rashi].en,
      rashiNe: RASHIS[graha.rashi].ne,
      degree: graha.degree,
      retrograde: graha.retrograde,
    })),
  };
  cache.set(key, result);
  return result;
}

function addOne(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function abhijitWindow(sunrise: Date, sunset: Date, timeZone: string): string {
  const mid = (sunrise.getTime() + sunset.getTime()) / 2;
  const half = 24 * 60 * 1000;
  return `${formatLocal(new Date(mid - half), timeZone)} – ${formatLocal(new Date(mid + half), timeZone)}`;
}
