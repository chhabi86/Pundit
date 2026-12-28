import { formatLocal } from "../localtime";
import type { Place } from "../places";
import { NAKSHATRAS, TITHI_EN, TITHI_NE, YOGA_EN, YOGA_NE, nakshatraIndex, norm360, rashiIndex } from "./constants";
import { sunriseAt, sunsetAt, sunMoonSidereal } from "./ephemeris";
import { ghadiPala, type Panchang } from "./panchang";
import { KARANA_MOVABLE, KARANA_MOVABLE_NE } from "./constants";

const RITU = ["Vasanta", "Vasanta", "Grishma", "Grishma", "Varsha", "Varsha", "Sharad", "Sharad", "Hemanta", "Hemanta", "Shishira", "Shishira"];
const RITU_NE = ["वसन्त", "वसन्त", "ग्रीष्म", "ग्रीष्म", "वर्षा", "वर्षा", "शरद", "शरद", "हेमन्त", "हेमन्त", "शिशिर", "शिशिर"];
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

function tithiIndex(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function karanaIndex(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 6);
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
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (same(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function bhadraWindows(place: Place, start: Date, end: Date) {
  const windows: string[] = [];
  let open: Date | null = null;
  for (let time = start.getTime(); time <= end.getTime(); time += 10 * 60 * 1000) {
    const at = new Date(time);
    const karana = karanaIndex(at);
    const vishti = karana !== 0 && karana < 57 && (karana - 1) % 7 === 6;
    if (vishti && !open) open = at;
    if (!vishti && open) {
      windows.push(`${formatLocal(open, place.timeZone)} – ${formatLocal(at, place.timeZone)}`);
      open = null;
    }
  }
  if (open) windows.push(`${formatLocal(open, place.timeZone)} – ${formatLocal(end, place.timeZone)}`);
  return windows;
}

export function patroDayExtras(day: string, place: Place, panchang: Panchang): PatroDayExtras {
  const sunrise = sunriseAt(place, day);
  const sunset = sunsetAt(place, day);
  const nextDay = new Date(`${day}T12:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const nextKey = nextDay.toISOString().slice(0, 10);
  const nextSunrise = sunriseAt(place, nextKey);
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
  const sankranti = sunRashi !== nextSunRashi;

  return {
    rituEn: RITU[sunRashi],
    rituNe: RITU_NE[sunRashi],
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
    sankrantiEn: sankranti ? "Sankranti" : "",
    sankrantiNe: sankranti ? "संक्रान्ति" : "",
  };
}
