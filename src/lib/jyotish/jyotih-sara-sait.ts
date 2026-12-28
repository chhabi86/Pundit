import type { Place } from "../places";
import { weekdayIndex } from "../localtime";
import { nakshatraIndex, norm360, rashiIndex } from "./constants";
import { grahaPositions, lagnaSidereal, sunMoonSidereal, sunriseAt, sunsetAt } from "./ephemeris";
import { isAdhikaMasa } from "./lagan";
import {
  bhadraBlocked,
  gradeAt,
  guruShukraBlocked,
  LAGAN_SETTINGS,
  sarvakaryaBlocked,
  tithiNumber,
  yogaBlocked,
  type LaganWindow,
} from "./muhurta-bhaskar";
import { adToBs, bsMonthLength, bsToAd } from "./sambat";
import { localClock } from "./muhurta-bhaskar";
import type { MuhuratRow } from "./lagan";

export type SaitKind = "griha" | "pasni" | "chuda";

const SHUBHA = ["guru", "shukra", "budha"] as const;

/** Jyotih Sara p. 43 v160: Dhruva/Sthira. */
const DHRUVA = new Set([3, 11, 20, 25]);
/** Jyotih Sara p. 44 v161: Chara. */
const CHARA_NAK = new Set([14, 6, 21, 22, 23]);
/** Jyotih Sara p. 44 v164: Laghu/Kshipra. Abhijit is outside the 27-nakshatra list. */
const LAGHU = new Set([12, 0, 7]);
/** Jyotih Sara p. 45 v165: Mridu. */
const MRIDU = new Set([4, 26, 13, 16]);

/** Jyotih Sara p. 116-117 v211-212: Sthira, Mridu, Laghu, and Chara. */
const PASNI_NAK = new Set([...DHRUVA, ...MRIDU, ...LAGHU, ...CHARA_NAK]);
/**
 * Jyotih Sara p. 118 v215: ध्रुवचरलघु. The tika on p. 119 reads मृदु instead of ध्रुव.
 * The Sanskrit verse is followed. विमित्र excludes Anuradha; शाकोपेत keeps Jyeshtha.
 */
const CHUDA_NAK = new Set([...DHRUVA, ...CHARA_NAK, ...LAGHU, 17]);
/** Jyotih Sara p. 194-195 v432: Revati, Mrigashira, Rohini, Chitra, Anuradha, three Uttaras. */
const GRIHA_NAK = new Set([26, 4, 3, 13, 16, 11, 20, 25]);

/** Jyotih Sara p. 143 v198-199. Sun rashi -> dagdha tithi, forbidden for every shubha work. */
const DAGDHA_BY_SUN: Record<number, number> = {
  11: 2, 8: 2,
  1: 4, 10: 4,
  0: 6, 3: 6,
  2: 8, 5: 8,
  7: 10, 4: 10,
  9: 12, 6: 12,
};

const GRIHA_MONTHS = new Set([10, 11, 2, 1]); // Magh, Falgun, Jestha, Baisakh. p. 195 v432.
const CHARA_LAGNA = new Set([0, 3, 6, 9]); // Mesha, Karka, Tula, Makara. p. 195 v433.
const PASNI_BAD_LAGNA = new Set([11, 0, 7]); // Meena, Mesha, Vrischika. p. 116 v211.
const UTTARAYANA = new Set([9, 10, 11, 0, 1, 2]); // Makara through Mithuna. Chuda p. 119.

const cache = new Map<string, LaganWindow[]>();

function houseOf(grahaRashi: number, lagna: number) {
  return ((grahaRashi - lagna + 12) % 12) + 1;
}

function kumbhaBad(sunNak: number, moonNak: number) {
  // Jyotih Sara p. 195-196 v434. Count from the Sun's nakshatra.
  // Mukha 1, east 4, south 4, west 4, north 4, garbha 4, guda 3, kantha 3.
  const step = (moonNak - sunNak + 27) % 27;
  if (step === 0) return true; // mukha, fire
  if (step >= 1 && step <= 4) return true; // east, ruin
  if (step >= 13 && step <= 16) return true; // north, quarrel
  if (step >= 17 && step <= 20) return true; // garbha, destruction
  return false;
}

function riteFail(place: Place, day: string, time: Date, kind: SaitKind) {
  const vara = weekdayIndex(day);
  if (kind === "griha" && ![1, 3, 4, 5, 6].includes(vara)) return "Weekday is excluded for Griha Pravesh";
  if (kind === "pasni" && (vara === 0 || vara === 2 || vara === 6)) return "Sunday, Tuesday, and Saturday are avoided";
  if (kind === "chuda" && ![1, 3, 4, 5].includes(vara)) return "Weekday is excluded for Chudakarma";

  const lum = sunMoonSidereal(time);
  const solarMonth = rashiIndex(lum.sun) + 1;
  const tithi = Math.floor(norm360(lum.moon - lum.sun) / 12);
  const number = tithiNumber(tithi);
  const nak = nakshatraIndex(lum.moon);
  const sunRashi = rashiIndex(lum.sun);

  if (kind === "griha") {
    if (!GRIHA_MONTHS.has(solarMonth)) return "Month is not a Griha Pravesh month";
    if (!GRIHA_NAK.has(nak)) return "Nakshatra is excluded for Griha Pravesh";
    if ([4, 9, 14].includes(number) || tithi === 29) return "Tithi is excluded for Griha Pravesh";
    if (kumbhaBad(nakshatraIndex(lum.sun), nak)) return "Kumbha chakra excludes this nakshatra";
  } else if (kind === "pasni") {
    if (!PASNI_NAK.has(nak)) return "Nakshatra is excluded for Pasni";
    if ([1, 4, 6, 8, 9, 11, 12, 14, 15].includes(number) || tithi === 29) return "Tithi is excluded for Pasni";
    if (tithi >= 15 && (number === 10 || number === 13)) return "Weak Moon tithi is excluded for Pasni";
  } else {
    if (!UTTARAYANA.has(sunRashi)) return "Chudakarma needs Uttarayana";
    if (solarMonth === 12) return "Chaitra is excluded for Chudakarma";
    if (!CHUDA_NAK.has(nak) || nak === 16) return "Nakshatra is excluded for Chudakarma";
    if ([1, 4, 6, 8, 9, 12, 14, 15].includes(number) || tithi === 29) return "Tithi is excluded for Chudakarma";
  }

  if (DAGDHA_BY_SUN[sunRashi] === number) return "Dagdha tithi";
  if (sarvakaryaBlocked(vara, nak, number)) return "Sarvakarya tyajya yoga";
  // Jyotih Sara p. 26 v88 and p. 30 v109: Guru/Shukra asta. Site also keeps vriddha and bala.
  if (LAGAN_SETTINGS.adhikaMasa && isAdhikaMasa(place, day)) return "Adhika masa";
  const asta = guruShukraBlocked(time);
  if (asta) return asta;
  if (yogaBlocked(time)) return "Yoga opening ghatis";
  if (bhadraBlocked(time, place, tithi, rashiIndex(lum.moon))) return "Bhadra";

  const lagna = Math.floor(lagnaSidereal(time, place.latitude, place.longitude) / 30);
  const positions = grahaPositions(time, false);
  if (kind === "griha") {
    if (CHARA_LAGNA.has(lagna)) return "Chara lagna is excluded for Griha Pravesh";
    if (!grihaLagnaOk(lagna, positions)) return "Lagna is not shuddha";
    return null;
  }
  if (kind === "pasni") {
    if (PASNI_BAD_LAGNA.has(lagna)) return "Lagna is excluded for Pasni";
    if (!pasniLagnaOk(lagna, positions)) return "Lagna is not shuddha";
    return null;
  }
  if (!chudaLagnaOk(lagna, positions)) return "Lagna is not shuddha";
  return null;
}

function grihaLagnaOk(lagna: number, positions: ReturnType<typeof grahaPositions>) {
  // Jyotih Sara p. 195 v433 and tika: benefics in kendra, trikona, 11, 2, or 3.
  // Papa in lagna, 3, 6, or 11 is also called good; the tika does not forbid papa elsewhere.
  const beneficHouses = new Set([1, 2, 3, 4, 5, 7, 9, 10, 11]);
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if ((SHUBHA as readonly string[]).includes(graha.id) && !beneficHouses.has(house)) return false;
  }
  return true;
}

function pasniLagnaOk(lagna: number, positions: ReturnType<typeof grahaPositions>) {
  // Jyotih Sara p. 117 v211-212: benefics in kendra, trikona, or 3; no graha in 10; Moon not in 6 or 8.
  // Papa in 3, 6, or 11 is the stated good placement; the verse does not name other papa houses as destroying.
  const beneficHouses = new Set([1, 3, 4, 5, 7, 9]);
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if (house === 10) return false;
    if ((SHUBHA as readonly string[]).includes(graha.id) && !beneficHouses.has(house)) return false;
    if (graha.id === "chandra" && (house === 6 || house === 8)) return false;
  }
  return true;
}

function chudaLagnaOk(lagna: number, positions: ReturnType<typeof grahaPositions>) {
  // Jyotih Sara p. 119 v215 and tika: the 8th house must be empty.
  // Papa in 3, 6, or 11 is called good; the tika does not forbid papa elsewhere.
  for (const graha of positions) {
    if (houseOf(graha.rashi, lagna) === 8) return false;
  }
  return true;
}

function findSaitEdge(place: Place, day: string, kind: SaitKind, passTime: number, failTime: number) {
  let pass = passTime;
  let fail = failTime;
  for (let i = 0; i < 12; i += 1) {
    const mid = (pass + fail) / 2;
    if (riteFail(place, day, new Date(mid), kind) === null) pass = mid;
    else fail = mid;
  }
  return pass;
}

function saitSplitPoints(place: Place, day: string, start: number, end: number) {
  const points = [start, end];
  const checks: ((date: Date) => number | string)[] = [
    (date) => Math.floor(norm360(sunMoonSidereal(date).moon - sunMoonSidereal(date).sun) / 12),
    (date) => nakshatraIndex(sunMoonSidereal(date).moon),
    (date) => Math.floor(lagnaSidereal(date, place.latitude, place.longitude) / 30),
    (date) => gradeAt(date, day).grade,
    (date) => rashiIndex(sunMoonSidereal(date).moon),
  ];
  const sample = 30 * 1000;
  for (const indexAt of checks) {
    let cursor = start + 1000;
    let previous = indexAt(new Date(cursor));
    while (cursor < end - 1000) {
      const next = Math.min(cursor + sample, end - 1000);
      if (indexAt(new Date(next)) === previous) {
        cursor = next;
        continue;
      }
      let lo = cursor;
      let hi = next;
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (indexAt(new Date(mid)) === previous) lo = mid;
        else hi = mid;
      }
      points.push(hi);
      previous = indexAt(new Date(Math.min(hi + 1000, end - 1000)));
      cursor = hi + 1000;
    }
  }
  return [...new Set(points.map((point) => Math.round(point)))].sort((a, b) => a - b);
}

function emitSaitWindow(place: Place, day: string, kind: SaitKind, from: number, to: number, windows: LaganWindow[]) {
  if (to - from < LAGAN_SETTINGS.minWindowMinutes * 60 * 1000) return;
  const points = saitSplitPoints(place, day, from, to);
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    if (end - start < LAGAN_SETTINGS.minWindowMinutes * 60 * 1000) continue;
    const mid = new Date((start + end) / 2);
    if (riteFail(place, day, mid, kind)) continue;
    const lum = sunMoonSidereal(mid);
    const tithi = Math.floor(norm360(lum.moon - lum.sun) / 12);
    const graded = gradeAt(mid, day);
    const lagna = Math.floor(lagnaSidereal(mid, place.latitude, place.longitude) / 30) + 1;
    const previous = windows[windows.length - 1];
    if (previous && previous.lagna === lagna && previous.grade === graded.grade && previous.tithi === tithiNumber(tithi) && previous.paksha === (tithi < 15 ? "shukla" : "krishna") && previous.nak === nakshatraIndex(lum.moon) && Math.abs(previous.end.getTime() - start) < 2000) {
      previous.end = new Date(end);
      continue;
    }
    windows.push({
      start: new Date(start),
      end: new Date(end),
      lagna,
      tithi: tithiNumber(tithi),
      paksha: tithi < 15 ? "shukla" : "krishna",
      nak: nakshatraIndex(lum.moon),
      grade: graded.grade,
      warn: graded.warn,
    });
  }
}

export function saitWindowsForDay(day: string, place: Place, kind: SaitKind): LaganWindow[] {
  const key = `${place.id}:${day}:${kind}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const rise = sunriseAt(place, day).getTime();
  const set = sunsetAt(place, day).getTime();
  const windows: LaganWindow[] = [];
  const step = 10 * 60 * 1000;
  let runStart: number | null = null;
  let lastPass: number | null = null;
  for (let time = rise; time < set; time += step) {
    const fail = riteFail(place, day, new Date(time), kind);
    if (fail) {
      if (runStart !== null) {
        emitSaitWindow(place, day, kind, runStart, findSaitEdge(place, day, kind, time - step, time), windows);
        runStart = null;
      }
      continue;
    }
    lastPass = time;
    if (runStart === null) {
      runStart = time === rise ? time : findSaitEdge(place, day, kind, time, time - step);
    }
  }
  if (runStart !== null) {
    const end = lastPass !== null && riteFail(place, day, new Date(set), kind) ? findSaitEdge(place, day, kind, lastPass, set) : set;
    emitSaitWindow(place, day, kind, runStart, end, windows);
  }
  cache.set(key, windows);
  return windows;
}

function rowsForSait(day: string, place: Place, kind: SaitKind): MuhuratRow[] {
  const bs = adToBs(day);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(day.slice(5, 7)) - 1];
  return saitWindowsForDay(day, place, kind).map((window) => ({
    ad: day,
    bsMonth: bs.month,
    bsDay: bs.day,
    gregorian: `${month} ${Number(day.slice(8))}`,
    vara: weekdayIndex(day),
    lagna: window.lagna,
    grade: window.grade,
    start: localClock(window.start, place.timeZone),
    end: localClock(window.end, place.timeZone),
    startAt: window.start.toISOString(),
    endAt: window.end.toISOString(),
    tithi: window.tithi,
    paksha: window.paksha,
    nak: window.nak,
  }));
}

export function monthSait(day: string, place: Place) {
  const bs = adToBs(day);
  const length = bsMonthLength(bs.year, bs.month);
  const griha: MuhuratRow[] = [];
  const pasni: MuhuratRow[] = [];
  const chuda: MuhuratRow[] = [];
  for (let index = 0; index < length; index += 1) {
    const cursor = bsToAd(bs.year, bs.month, index + 1);
    griha.push(...rowsForSait(cursor, place, "griha"));
    pasni.push(...rowsForSait(cursor, place, "pasni"));
    chuda.push(...rowsForSait(cursor, place, "chuda"));
  }
  return { bsYear: bs.year, bsMonth: bs.month, griha, pasni, chuda };
}
