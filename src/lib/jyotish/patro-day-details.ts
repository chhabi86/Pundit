import { addDays, formatLocal } from "../localtime";
import type { Place } from "../places";
import { KARANA_MOVABLE, KARANA_MOVABLE_NE, NAKSHATRAS, TITHI_EN, TITHI_NE, YOGA_EN, YOGA_NE, nakshatraIndex, norm360, rashiIndex } from "./constants";
import { sunriseAt, sunsetAt, sunMoonSidereal } from "./ephemeris";
import { ghadiPala, type Panchang } from "./panchang";

/** Sun rashi 0 is Mesha. Seasons pair the signs as 0 Vasanta, 1-2 Grishma, 3-4 Varsha, 5-6 Sharad, 7-8 Hemanta, 9-10 Shishira, 11 Vasanta. */
const RITU = ["Vasanta", "Grishma", "Grishma", "Varsha", "Varsha", "Sharad", "Sharad", "Hemanta", "Hemanta", "Shishira", "Shishira", "Vasanta"];
const RITU_NE = ["वसन्त", "ग्रीष्म", "ग्रीष्म", "वर्षा", "वर्षा", "शरद", "शरद", "हेमन्त", "हेमन्त", "शिशिर", "शिशिर", "वसन्त"];
const SANKRANTI_EN = ["Mesh Sankranti", "Vrishabh Sankranti", "Mithun Sankranti", "Saune Sankranti", "Simha Sankranti", "Kanya Sankranti", "Tula Sankranti", "Vrishchik Sankranti", "Dhanu Sankranti", "Maghe Sankranti", "Kumbha Sankranti", "Meen Sankranti"];
const SANKRANTI_NE = ["मेष संक्रान्ति", "वृष संक्रान्ति", "मिथुन संक्रान्ति", "साउने संक्रान्ति", "सिंह संक्रान्ति", "कन्या संक्रान्ति", "तुला संक्रान्ति", "वृश्चिक संक्रान्ति", "धनु संक्रान्ति", "माघे संक्रान्ति", "कुम्भ संक्रान्ति", "मीन संक्रान्ति"];
const DISHA_EN = ["West", "East", "North", "North", "South", "West", "East"];
const DISHA_NE = ["पश्चिम", "पूर्व", "उत्तर", "उत्तर", "दक्षिण", "पश्चिम", "पूर्व"];
const VAAS_EN = ["East", "South", "West", "North"];
const VAAS_NE = ["पूर्व", "दक्षिण", "पश्चिम", "उत्तर"];

export type PatroDayExtras = {
  rituEn: string;
  rituNe: string;
  ayanaEn: string;
  ayanaNe: string;
  dinamanGhadi: string;
  ratrimanGhadi: string;
  nextTithiEn: string;
  nextTithiNe: string;
  nextNakshatraEn: string;
  nextNakshatraNe: string;
  nextYogaEn: string;
  nextYogaNe: string;
  nextKaranaEn: string;
  nextKaranaNe: string;
  brahmaEn: string;
  dishashoolEn: string;
  dishashoolNe: string;
  chandraVaasEn: string;
  chandraVaasNe: string;
  bhadraEn: string[];
  sankrantiEn: string;
  sankrantiNe: string;
};

export function rituForSunRashi(sunRashi: number) {
  const index = ((sunRashi % 12) + 12) % 12;
  return { en: RITU[index], ne: RITU_NE[index] };
}

function tithiIndex(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function karanaIndex(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 6);
}

function isVishti(date: Date) {
  const karana = karanaIndex(date);
  return karana !== 0 && karana < 57 && (karana - 1) % 7 === 6;
}

function karanaName(index: number) {
  if (index === 0) return { en: "Kimstughna", ne: "किंस्तुघ्न" };
  if (index === 57) return { en: "Shakuni", ne: "शकुनि" };
  if (index === 58) return { en: "Chatushpada", ne: "चतुष्पाद" };
  if (index === 59) return { en: "Naga", ne: "नाग" };
  const movable = (index - 1) % 7;
  return { en: KARANA_MOVABLE[movable], ne: KARANA_MOVABLE_NE[movable] };
}

function ghadiText(sunrise: Date, event: Date) {
  const value = ghadiPala(sunrise, event);
  return `${value.ghadi} ghadi ${String(value.pala).padStart(2, "0")} pala`;
}

function findEnd(start: Date, same: (date: Date) => boolean) {
  let lo = start.getTime();
  let hi = lo + 36 * 60 * 60 * 1000;
  while (same(new Date(hi)) && hi - lo < 3 * 24 * 60 * 60 * 1000) hi += 12 * 60 * 60 * 1000;
  for (let i = 0; i < 40; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (same(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function findChange(start: Date, end: Date, same: (date: Date) => boolean) {
  let lo = start.getTime();
  let hi = end.getTime();
  for (let i = 0; i < 40; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (same(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

const PROBE_MS = 30 * 60 * 1000;

function nextProbe(from: Date, end: Date) {
  const next = from.getTime() + PROBE_MS;
  return new Date(Math.min(next, end.getTime()));
}

function bhadraWindows(place: Place, start: Date, end: Date) {
  const windows: string[] = [];
  let cursor = start;
  while (cursor.getTime() < end.getTime()) {
    if (isVishti(cursor)) {
      let lastVishti = cursor;
      let probe = nextProbe(cursor, end);
      while (probe.getTime() < end.getTime() && isVishti(probe)) {
        lastVishti = probe;
        probe = nextProbe(probe, end);
      }
      const exit = isVishti(probe) ? probe : findChange(lastVishti, probe, isVishti);
      windows.push(`${formatLocal(cursor, place.timeZone)} – ${formatLocal(exit, place.timeZone)}`);
      if (exit.getTime() >= end.getTime()) break;
      cursor = new Date(exit.getTime() + 1000);
      continue;
    }
    let previous = cursor;
    let probe = nextProbe(cursor, end);
    let found = isVishti(probe);
    while (!found && probe.getTime() < end.getTime()) {
      previous = probe;
      probe = nextProbe(probe, end);
      found = isVishti(probe);
    }
    if (!found) break;
    const entry = findChange(previous, probe, (date) => !isVishti(date));
    if (entry.getTime() <= cursor.getTime()) break;
    cursor = entry;
  }
  return windows;
}

function sankrantiIngress(sunrise: Date, nextSunrise: Date, sunRashi: number) {
  return findChange(sunrise, nextSunrise, (date) => rashiIndex(sunMoonSidereal(date).sun) === sunRashi);
}

export function patroDayExtras(day: string, place: Place, panchang: Panchang): PatroDayExtras {
  const sunrise = sunriseAt(place, day);
  const sunset = sunsetAt(place, day);
  const nextSunrise = sunriseAt(place, addDays(day, 1));
  const sunRashi = rashiIndex(sunMoonSidereal(sunrise).sun);
  const moonRashi = rashiIndex(panchang.moonSidereal);
  const vara = new Date(`${day}T12:00:00Z`).getUTCDay();
  const nextSunRashi = rashiIndex(sunMoonSidereal(nextSunrise).sun);
  const tithi = tithiIndex(sunrise);
  const nak = nakshatraIndex(sunMoonSidereal(sunrise).moon);
  const yoga = Math.floor(norm360(sunMoonSidereal(sunrise).sun + sunMoonSidereal(sunrise).moon) / (360 / 27));
  const karana = karanaIndex(sunrise);
  const tithiEnd = findEnd(sunrise, (date) => tithiIndex(date) === tithi);
  const nakEnd = findEnd(sunrise, (date) => nakshatraIndex(sunMoonSidereal(date).moon) === nak);
  const yogaEnd = findEnd(sunrise, (date) => Math.floor(norm360(sunMoonSidereal(date).sun + sunMoonSidereal(date).moon) / (360 / 27)) === yoga);
  const karanaEnd = findEnd(sunrise, (date) => karanaIndex(date) === karana);
  const brahmaStart = new Date(sunrise.getTime() - 96 * 60 * 1000);
  const brahmaEnd = new Date(sunrise.getTime() - 48 * 60 * 1000);
  const ritu = rituForSunRashi(sunRashi);
  const sankranti = sunRashi !== nextSunRashi;
  const ingress = sankranti ? sankrantiIngress(sunrise, nextSunrise, sunRashi) : null;
  const ingressClock = ingress ? formatLocal(ingress, place.timeZone) : "";

  return {
    rituEn: ritu.en,
    rituNe: ritu.ne,
    ayanaEn: [9, 10, 11, 0, 1, 2].includes(sunRashi) ? "Uttarayana" : "Dakshinayana",
    ayanaNe: [9, 10, 11, 0, 1, 2].includes(sunRashi) ? "उत्तरायण" : "दक्षिणायन",
    dinamanGhadi: ghadiText(sunrise, sunset),
    ratrimanGhadi: ghadiText(sunset, nextSunrise),
    nextTithiEn: tithiEnd < nextSunrise ? TITHI_EN[(tithi + 1) % 30] : "",
    nextTithiNe: tithiEnd < nextSunrise ? TITHI_NE[(tithi + 1) % 30] : "",
    nextNakshatraEn: nakEnd < nextSunrise ? NAKSHATRAS[(nak + 1) % 27].en : "",
    nextNakshatraNe: nakEnd < nextSunrise ? NAKSHATRAS[(nak + 1) % 27].ne : "",
    nextYogaEn: yogaEnd < nextSunrise ? YOGA_EN[(yoga + 1) % 27] : "",
    nextYogaNe: yogaEnd < nextSunrise ? YOGA_NE[(yoga + 1) % 27] : "",
    nextKaranaEn: karanaEnd < nextSunrise ? karanaName((karana + 1) % 60).en : "",
    nextKaranaNe: karanaEnd < nextSunrise ? karanaName((karana + 1) % 60).ne : "",
    brahmaEn: `${formatLocal(brahmaStart, place.timeZone)} – ${formatLocal(brahmaEnd, place.timeZone)}`,
    dishashoolEn: DISHA_EN[vara],
    dishashoolNe: DISHA_NE[vara],
    chandraVaasEn: VAAS_EN[moonRashi % 4],
    chandraVaasNe: VAAS_NE[moonRashi % 4],
    bhadraEn: bhadraWindows(place, sunrise, nextSunrise),
    sankrantiEn: ingress ? `${SANKRANTI_EN[nextSunRashi]} · ${ingressClock}` : "",
    sankrantiNe: ingress ? `${SANKRANTI_NE[nextSunRashi]} · ${ingressClock}` : "",
  };
}
