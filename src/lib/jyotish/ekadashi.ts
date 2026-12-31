/**
 * Yearly Ekadashi list for one place.
 *
 * Tithi ends and ghadi-pala use the same sunrise search as the Patro panel.
 * Smarta observance follows Ekadashi at local sunrise. Vaishnava observance
 * rejects an Ekadashi touched by Dashami at Arunodaya, four ghadi before sunrise.
 * Jyotih Sara verses 188–192 and 200 are cited on the page; the two-tradition
 * split follows Dharmasindhu and Nirnaya Sindhu where that book is silent.
 */

import { addDays, formatLocal, localDate, weekdayIndex } from "../localtime";
import type { Place } from "../places";
import { BS_END_YEAR, BS_START_YEAR } from "./bs-calendar";
import { sunriseAt } from "./ephemeris";
import { isAdhikaMasa } from "./lagan";
import { ghadiPala, tithiAt, tithiEndAfter } from "./panchang";
import { AD_TABLE_END, AD_TABLE_START } from "../patro-day";
import { adToBs, bsMonthLength, bsToAd, purnimantaMonthAt } from "./sambat";

const ARUNODAYA_MS = 96 * 60 * 1000;

const NAMES: Record<string, { shukla: [string, string]; krishna: [string, string] }> = {
  Chaitra: { shukla: ["Kamada Ekadashi", "कामदा एकादशी"], krishna: ["Papamochani Ekadashi", "पापमोचनी एकादशी"] },
  Vaishakha: { shukla: ["Mohini Ekadashi", "मोहिनी एकादशी"], krishna: ["Varuthini Ekadashi", "वरूथिनी एकादशी"] },
  Jyeshtha: { shukla: ["Nirjala Ekadashi", "निर्जला एकादशी"], krishna: ["Apara Ekadashi", "अपरा एकादशी"] },
  Ashadha: { shukla: ["Harishayani Ekadashi", "हरिशयनी एकादशी (ठूली)"], krishna: ["Yogini Ekadashi", "योगिनी एकादशी"] },
  Shravana: { shukla: ["Putrada Ekadashi", "पुत्रदा एकादशी"], krishna: ["Kamika Ekadashi", "कामिका एकादशी"] },
  Bhadrapada: { shukla: ["Hariparivartini Ekadashi", "हरिपरिवर्तिनी एकादशी"], krishna: ["Aja Ekadashi", "अजा एकादशी"] },
  Ashwin: { shukla: ["Papankusha Ekadashi", "पापाङ्कुशा एकादशी"], krishna: ["Indira Ekadashi", "इन्दिरा एकादशी"] },
  Kartik: { shukla: ["Haribodhini Ekadashi", "हरिबोधिनी एकादशी"], krishna: ["Rama Ekadashi", "रमा एकादशी"] },
  Margashirsha: { shukla: ["Mokshada Ekadashi", "मोक्षदा एकादशी"], krishna: ["Utpattika Ekadashi", "उत्पत्तिका एकादशी"] },
  Pausha: { shukla: ["Pausha Putrada Ekadashi", "पुत्रदा एकादशी (पौष)"], krishna: ["Saphala Ekadashi", "सफला एकादशी"] },
  Magha: { shukla: ["Jaya Ekadashi", "जया एकादशी"], krishna: ["Shattila Ekadashi", "षट्तिला एकादशी"] },
  Phalguna: { shukla: ["Amalaki Ekadashi", "आमलकी एकादशी"], krishna: ["Vijaya Ekadashi", "विजया एकादशी"] },
};

const VARA_NE = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
const VARA_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const AD_MONTH_NE = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रेल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
const AD_MONTH_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export type VrataKind = "sarvesham" | "smarta" | "vaishnava";

export type EkadashiRow = {
  day: string;
  ekadashiTithi: number;
  kind: VrataKind;
  nameEn: string;
  nameNe: string;
  adLabelEn: string;
  adLabelNe: string;
  bsEn: string;
  bsNe: string;
  varaEn: string;
  varaNe: string;
  pakshaEn: string;
  pakshaNe: string;
  monthEn: string;
  monthNe: string;
  adhika: boolean;
  kshaya: boolean;
  vriddhi: boolean;
  dashamiVedha: boolean;
  startAfterSunrise: boolean;
  ekadashiAtSunrise: boolean;
  startClock: string;
  startGhadi: number;
  startPala: number;
  endClock: string;
  endGhadi: number;
  endPala: number;
  endDay: string;
  paranaDay: string;
  paranaStartClock: string;
  paranaEndClock: string;
  paranaStartGhadi: number;
  paranaStartPala: number;
  paranaEndGhadi: number;
  paranaEndPala: number;
  paranaOnTrayodashi: boolean;
};

function isEkadashi(tithi: number) {
  return tithi === 10 || tithi === 25;
}

function isDashami(tithi: number) {
  return tithi === 9 || tithi === 24;
}

function isDwadashi(tithi: number) {
  return tithi === 11 || tithi === 26;
}

function civilDay(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function tithiStartBefore(instant: Date) {
  const target = tithiAt(instant);
  let lo = instant.getTime() - 36 * 60 * 60 * 1000;
  let hi = instant.getTime();
  while (tithiAt(new Date(lo)) === target && instant.getTime() - lo < 3 * 24 * 60 * 60 * 1000) {
    lo -= 12 * 60 * 60 * 1000;
  }
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (tithiAt(new Date(mid)) === target) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

function sunriseDayFor(place: Place, instant: Date) {
  const guess = civilDay(instant, place.timeZone);
  const sunrise = sunriseAt(place, guess);
  if (instant.getTime() >= sunrise.getTime()) return guess;
  return addDays(guess, -1);
}

function ghadiFromDay(place: Place, day: string, event: Date) {
  return ghadiPala(sunriseAt(place, day), event);
}

function firstSunriseOnOrAfter(place: Place, instant: Date, fromDay: string) {
  let day = fromDay;
  for (let i = 0; i < 4; i += 1) {
    if (sunriseAt(place, day).getTime() >= instant.getTime()) return day;
    day = addDays(day, 1);
  }
  return day;
}

function labels(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  const bs = adToBs(day);
  const neDigits = (value: number | string) => String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
  return {
    adLabelEn: `${AD_MONTH_EN[month - 1]} ${date}, ${year}`,
    adLabelNe: `${AD_MONTH_NE[month - 1]} ${neDigits(date)}`,
    bsEn: `${bs.day} ${["Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"][bs.month - 1]} ${bs.year}`,
    bsNe: `${neDigits(bs.year)} ${["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फाल्गुन", "चैत"][bs.month - 1]} ${neDigits(bs.day)}`,
  };
}

function observanceRow(
  place: Place,
  day: string,
  kind: VrataKind,
  span: {
    tithi: number;
    start: Date;
    end: Date;
    kshaya: boolean;
    vriddhi: boolean;
  },
): EkadashiRow {
  const sunrise = sunriseAt(place, day);
  const month = purnimantaMonthAt(place, day);
  const adhika = isAdhikaMasa(place, day);
  const shukla = span.tithi === 10;
  const named = adhika
    ? shukla
      ? (["Padmini Ekadashi", "पद्मिनी एकादशी"] as [string, string])
      : (["Parama Ekadashi", "परमा एकादशी"] as [string, string])
    : shukla
      ? NAMES[month.lunarEn].shukla
      : NAMES[month.lunarEn].krishna;
  const suffixEn = kind === "sarvesham" ? "Vratam sarvesham" : kind === "smarta" ? "Vratam smartanam" : "Vratam vaishnavanam";
  const suffixNe = kind === "sarvesham" ? "व्रतम् सर्वेषाम्" : kind === "smarta" ? "व्रतम् स्मार्तानाम्" : "व्रतम् वैष्णवानाम्";
  const endDay = sunriseDayFor(place, new Date(span.end.getTime() - 1000));
  const sunriseIsEkadashi = tithiAt(sunrise) === span.tithi;
  const endGhadi = ghadiFromDay(place, sunriseIsEkadashi ? day : endDay, span.end);
  const startAfterSunrise = span.start.getTime() > sunrise.getTime();
  const startGhadi = startAfterSunrise ? ghadiFromDay(place, day, span.start) : { ghadi: 0, pala: 0 };
  const arunodaya = new Date(sunrise.getTime() - ARUNODAYA_MS);
  const dashamiVedha = isDashami(tithiAt(arunodaya));

  const dwadashiStart = span.end;
  const dwadashiEnd = tithiEndAfter(dwadashiStart);
  const harivasaraEnd = new Date(dwadashiStart.getTime() + (dwadashiEnd.getTime() - dwadashiStart.getTime()) / 4);
  let paranaDay = firstSunriseOnOrAfter(place, dwadashiStart, civilDay(dwadashiStart, place.timeZone));
  let paranaOnTrayodashi = false;
  let paranaStart: Date;
  let paranaEnd: Date;
  if (!sunriseIsEkadashi) {
    // The vrata is kept on Dwadashi, so the fast is broken on Trayodashi.
    paranaOnTrayodashi = true;
    paranaDay = addDays(day, 1);
    paranaStart = sunriseAt(place, paranaDay);
    paranaEnd = tithiEndAfter(paranaStart);
  } else {
    if (!isDwadashi(tithiAt(sunriseAt(place, paranaDay)))) {
      paranaDay = sunriseDayFor(place, new Date(dwadashiEnd.getTime() - 1000));
    }
    const paranaSunrise = sunriseAt(place, paranaDay);
    paranaStart = new Date(Math.max(paranaSunrise.getTime(), harivasaraEnd.getTime()));
    paranaEnd = dwadashiEnd;
    if (paranaStart.getTime() >= paranaEnd.getTime()) {
      paranaOnTrayodashi = true;
      paranaDay = addDays(paranaDay, 1);
      paranaStart = sunriseAt(place, paranaDay);
      paranaEnd = tithiEndAfter(paranaStart);
    }
  }
  const paranaStartGhadi = ghadiFromDay(place, paranaDay, paranaStart);
  const paranaEndGhadi = ghadiFromDay(place, paranaDay, paranaEnd);
  const date = labels(day);
  const vara = weekdayIndex(day);

  return {
    day,
    ekadashiTithi: span.tithi,
    kind,
    nameEn: `${named[0]} ${suffixEn}`,
    nameNe: `${named[1]} ${suffixNe}`,
    adLabelEn: date.adLabelEn,
    adLabelNe: date.adLabelNe,
    bsEn: date.bsEn,
    bsNe: date.bsNe,
    varaEn: VARA_EN[vara],
    varaNe: VARA_NE[vara],
    pakshaEn: shukla ? "Shukla" : "Krishna",
    pakshaNe: shukla ? "शुक्लपक्ष" : "कृष्णपक्ष",
    monthEn: adhika ? `Adhik ${month.lunarEn}` : month.lunarEn,
    monthNe: adhika ? `अधिक ${month.lunarNe}` : month.lunarNe,
    adhika,
    kshaya: span.kshaya,
    vriddhi: span.vriddhi,
    dashamiVedha,
    startAfterSunrise,
    ekadashiAtSunrise: sunriseIsEkadashi,
    startClock: formatLocal(span.start, place.timeZone),
    startGhadi: startGhadi.ghadi,
    startPala: startGhadi.pala,
    endClock: formatLocal(span.end, place.timeZone),
    endGhadi: endGhadi.ghadi,
    endPala: endGhadi.pala,
    endDay,
    paranaDay,
    paranaStartClock: formatLocal(paranaStart, place.timeZone),
    paranaEndClock: formatLocal(paranaEnd, place.timeZone),
    paranaStartGhadi: paranaStartGhadi.ghadi,
    paranaStartPala: paranaStartGhadi.pala,
    paranaEndGhadi: paranaEndGhadi.ghadi,
    paranaEndPala: paranaEndGhadi.pala,
    paranaOnTrayodashi,
  };
}

function dwadashiDayAfter(place: Place, ekadashiEnd: Date, fromDay: string) {
  let day = fromDay;
  for (let i = 0; i < 4; i += 1) {
    const sunrise = sunriseAt(place, day);
    if (sunrise.getTime() >= ekadashiEnd.getTime() && isDwadashi(tithiAt(sunrise))) return day;
    if (isDwadashi(tithiAt(sunrise)) && sunrise.getTime() < ekadashiEnd.getTime()) return day;
    day = addDays(day, 1);
  }
  return addDays(fromDay, 1);
}

export function ekadashiYearBounds(params: { bsYear?: string }, today: string) {
  const fallback = adToBs(today < AD_TABLE_START ? AD_TABLE_START : today > AD_TABLE_END ? AD_TABLE_END : today).year;
  const requested = Number(params.bsYear);
  const year = Number.isInteger(requested) && requested >= BS_START_YEAR && requested <= BS_END_YEAR ? requested : fallback;
  return {
    year,
    start: bsToAd(year, 1, 1),
    end: bsToAd(year, 12, bsMonthLength(year, 12)),
  };
}

export function ekadashiForYear(place: Place, start: string, end: string): EkadashiRow[] {
  const rows: EkadashiRow[] = [];
  const seen = new Set<number>();
  let day = addDays(start, -2);
  const last = addDays(end, 2);
  while (day <= last) {
    const sunrise = sunriseAt(place, day);
    const tithi = tithiAt(sunrise);
    let startInstant: Date | null = null;
    let ekadashiTithi = -1;
    if (isEkadashi(tithi)) {
      startInstant = tithiStartBefore(sunrise);
      ekadashiTithi = tithi;
    } else if (isDashami(tithi)) {
      const dashamiEnd = tithiEndAfter(sunrise);
      const nextSunrise = sunriseAt(place, addDays(day, 1));
      if (dashamiEnd.getTime() < nextSunrise.getTime() && isEkadashi(tithiAt(dashamiEnd))) {
        startInstant = dashamiEnd;
        ekadashiTithi = tithiAt(dashamiEnd);
      }
    }
    if (startInstant && !seen.has(startInstant.getTime())) {
      seen.add(startInstant.getTime());
      const endInstant = tithiEndAfter(startInstant);
      const udayaDays: string[] = [];
      let cursor = sunriseDayFor(place, startInstant);
      for (let i = 0; i < 4; i += 1) {
        const rise = sunriseAt(place, cursor);
        if (rise.getTime() >= endInstant.getTime()) break;
        if (rise.getTime() >= startInstant.getTime() && tithiAt(rise) === ekadashiTithi) udayaDays.push(cursor);
        cursor = addDays(cursor, 1);
      }
      const kshaya = udayaDays.length === 0;
      const vriddhi = udayaDays.length > 1;
      const span = { tithi: ekadashiTithi, start: startInstant, end: endInstant, kshaya, vriddhi };
      const startDay = civilDay(startInstant, place.timeZone);
      let smartaDay = udayaDays[0] ?? dwadashiDayAfter(place, endInstant, addDays(startDay, 1));
      let vaishnavaDay = smartaDay;
      const checkDay = udayaDays[0] ?? startDay;
      const checkSunrise = sunriseAt(place, checkDay);
      const vedha = isDashami(tithiAt(new Date(checkSunrise.getTime() - ARUNODAYA_MS)));
      if (vedha) vaishnavaDay = addDays(checkDay, 1);
      if (kshaya) {
        // Jyotih Sara 188: a lost Ekadashi with a full Dwadashi is kept on the pure Dwadashi.
        smartaDay = dwadashiDayAfter(place, endInstant, addDays(startDay, 1));
        vaishnavaDay = smartaDay;
      }
      const inYear = (value: string) => value >= start && value <= end;
      if (smartaDay === vaishnavaDay) {
        if (inYear(smartaDay)) rows.push(observanceRow(place, smartaDay, "sarvesham", span));
      } else {
        if (inYear(smartaDay)) rows.push(observanceRow(place, smartaDay, "smarta", span));
        if (inYear(vaishnavaDay)) rows.push(observanceRow(place, vaishnavaDay, "vaishnava", span));
      }
    }
    day = addDays(day, 1);
  }
  return rows.sort((a, b) => a.day.localeCompare(b.day) || a.kind.localeCompare(b.kind));
}

export function placeLocalDate(place: Place, now = new Date()) {
  return localDate(now, place.timeZone);
}

export function orderEkadashiRows<T extends { day: string; kind: string }>(rows: T[], today: string): T[] {
  const byDate = (a: T, b: T) => a.day.localeCompare(b.day) || a.kind.localeCompare(b.kind);
  const upcoming = rows.filter((row) => row.day >= today).sort(byDate);
  const past = rows.filter((row) => row.day < today).sort(byDate);
  return [...upcoming, ...past];
}
