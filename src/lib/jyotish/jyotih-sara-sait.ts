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
export type GrihaHouse = "new" | "old" | "";
export type SaitOptions = { grihaHouse?: GrihaHouse; calendar?: "bs" | "ad" };

const SHUBHA = ["guru", "shukra", "budha"] as const;
/** Same malefic set as Bratabandha and Bibaha in muhurta-bhaskar.ts. */
const PAPA = new Set(["surya", "mangal", "shani", "rahu", "ketu"]);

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
 * Muhurta-Bhaskar p. 62 v52 and Jyotih Sara p. 119 tika: Mridu without Anuradha,
 * plus Chara, Laghu, and Jyeshtha. Dhruva nakshatras are left out.
 */
const CHUDA_NAK = new Set([0, 4, 6, 7, 12, 13, 14, 17, 21, 22, 23, 26]);
/** Jyotih Sara p. 194-195 v432: Revati, Mrigashira, Rohini, Chitra, Anuradha, three Uttaras. */
const GRIHA_NAK = new Set([26, 4, 3, 13, 16, 11, 20, 25]);
/** Jirna Griha Pravesh: Rohini, Mrigashira, Pushya, three Uttaras, Chitra, Swati, Dhanishtha, Shatabhisha, Revati. */
const GRIHA_OLD_NAK = new Set([3, 4, 7, 11, 13, 14, 20, 22, 23, 25, 26]);

/** Jyotih Sara p. 143 v198-199. Sun rashi -> dagdha tithi, forbidden for every shubha work. */
const DAGDHA_BY_SUN: Record<number, number> = {
  11: 2, 8: 2,
  1: 4, 10: 4,
  0: 6, 3: 6,
  2: 8, 5: 8,
  7: 10, 4: 10,
  9: 12, 6: 12,
};

const GRIHA_MONTHS = new Set([10, 11, 1, 2]); // Magh, Falgun, Baisakh, Jestha. Civil BS month.
const GRIHA_OLD_MONTHS = new Set([10, 11, 1, 2, 4, 7, 8]); // plus Shrawan, Kartik, Mangsir for an old house.
const CHUDA_MONTHS = new Set([10, 11, 1, 2, 3]); // Magh, Falgun, Baisakh, Jestha, Ashadh. No Poush or Chaitra.
const CHARA_LAGNA = new Set([0, 3, 6, 9]); // Mesha, Karka, Tula, Makara. p. 195 v433.
const PASNI_BAD_LAGNA = new Set([11, 0, 7]); // Meena, Mesha, Vrischika. p. 116 v211.
const UTTARAYANA = new Set([9, 10, 11, 0, 1, 2]); // Makara through Mithuna.
const KENDRA_TRIKONA = new Set([1, 4, 5, 7, 9, 10]);
const GRIHA_BENEFIC = new Set([1, 2, 3, 5, 7, 9, 10, 11]);
/** Bratabandha rejects a malefic in these houses. The same check keeps 2083 windows open. */
const PAPA_BAD = new Set([1, 5, 8]);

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

function riteFail(place: Place, day: string, time: Date, kind: SaitKind, options: SaitOptions = {}) {
  const vara = weekdayIndex(day);
  if (kind === "griha" && ![1, 3, 4, 5, 6].includes(vara)) return "Weekday is excluded for Griha Pravesh";
  if (kind === "pasni" && (vara === 0 || vara === 2 || vara === 6)) return "Sunday, Tuesday, and Saturday are avoided";
  if (kind === "chuda" && ![1, 3, 4, 5].includes(vara)) return "Weekday is excluded for Chudakarma";

  const lum = sunMoonSidereal(time);
  const tithi = Math.floor(norm360(lum.moon - lum.sun) / 12);
  const number = tithiNumber(tithi);
  const nak = nakshatraIndex(lum.moon);
  const sunRashi = rashiIndex(lum.sun);
  const bsMonth = adToBs(day).month;
  const oldHouse = kind === "griha" && options.grihaHouse === "old";

  if (kind === "griha") {
    const months = oldHouse ? GRIHA_OLD_MONTHS : GRIHA_MONTHS;
    if (!months.has(bsMonth)) return "Month is not a Griha Pravesh month";
    if (GRIHA_MONTHS.has(bsMonth) && !UTTARAYANA.has(sunRashi)) return "Griha Pravesh needs Uttarayana";
    if (!(oldHouse ? GRIHA_OLD_NAK : GRIHA_NAK).has(nak)) return "Nakshatra is excluded for Griha Pravesh";
    if ([4, 9, 14].includes(number) || tithi === 29) return "Tithi is excluded for Griha Pravesh";
    if (kumbhaBad(nakshatraIndex(lum.sun), nak)) return "Kumbha chakra excludes this nakshatra";
  } else if (kind === "pasni") {
    if (!PASNI_NAK.has(nak)) return "Nakshatra is excluded for Pasni";
    if ([1, 4, 6, 8, 9, 11, 12, 14, 15].includes(number) || tithi === 29) return "Tithi is excluded for Pasni";
    if (tithi >= 15 && (number === 10 || number === 13)) return "Weak Moon tithi is excluded for Pasni";
  } else {
    if (!CHUDA_MONTHS.has(bsMonth)) return "Month is not a Chudakarma month";
    if (!UTTARAYANA.has(sunRashi)) return "Chudakarma needs Uttarayana";
    if (!CHUDA_NAK.has(nak)) return "Nakshatra is excluded for Chudakarma";
    if ([1, 4, 6, 8, 9, 12, 14, 15].includes(number) || tithi === 29) return "Tithi is excluded for Chudakarma";
  }

  if (DAGDHA_BY_SUN[sunRashi] === number) return "Dagdha tithi";
  if (sarvakaryaBlocked(vara, nak, number)) return "Sarvakarya tyajya yoga";
  // Jyotih Sara p. 26 v88 and p. 30 v109: Guru/Shukra asta. Site also keeps vriddha and bala.
  // An old-house entry waives the Shukra dosha.
  if (LAGAN_SETTINGS.adhikaMasa && isAdhikaMasa(place, day)) return "Adhika masa";
  const asta = guruShukraBlocked(time, oldHouse);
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
  // Muhurta-Bhaskar p. 101 v40 Sharada tika and the panchang sheet: 4th and 8th empty,
  // benefics in 1, 2, 3, 5, 7, 9, 10, 11. A malefic cannot occupy the empty 4th or 8th.
  // Requiring every malefic to sit only in 3, 6, and 11 removes every 2083 window.
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if (house === 4 || house === 8) return false;
    if ((SHUBHA as readonly string[]).includes(graha.id) && !GRIHA_BENEFIC.has(house)) return false;
  }
  return true;
}

function pasniLagnaOk(lagna: number, positions: ReturnType<typeof grahaPositions>) {
  // Muhurta-Bhaskar p. 60-61: benefics in kendra and trikona, 10th house empty, Moon not in 6 or 8.
  // Malefics use the Bratabandha set and stay out of 1, 5, and 8.
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if (house === 10) return false;
    if ((SHUBHA as readonly string[]).includes(graha.id) && !KENDRA_TRIKONA.has(house)) return false;
    if (PAPA.has(graha.id) && PAPA_BAD.has(house)) return false;
    if (graha.id === "chandra" && (house === 6 || house === 8)) return false;
  }
  return true;
}

function chudaLagnaOk(lagna: number, positions: ReturnType<typeof grahaPositions>) {
  // Muhurta-Bhaskar p. 62-63 v53: 8th house empty, benefics in kendra and trikona.
  // Malefics use the Bratabandha set and stay out of 1, 5, and 8.
  for (const graha of positions) {
    const house = houseOf(graha.rashi, lagna);
    if (house === 8) return false;
    if ((SHUBHA as readonly string[]).includes(graha.id) && !KENDRA_TRIKONA.has(house)) return false;
    if (PAPA.has(graha.id) && PAPA_BAD.has(house)) return false;
  }
  return true;
}

function findSaitEdge(place: Place, day: string, kind: SaitKind, passTime: number, failTime: number, options: SaitOptions) {
  let pass = passTime;
  let fail = failTime;
  for (let i = 0; i < 12; i += 1) {
    const mid = (pass + fail) / 2;
    if (riteFail(place, day, new Date(mid), kind, options) === null) pass = mid;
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

function emitSaitWindow(place: Place, day: string, kind: SaitKind, from: number, to: number, windows: LaganWindow[], options: SaitOptions) {
  if (to - from < LAGAN_SETTINGS.minWindowMinutes * 60 * 1000) return;
  const points = saitSplitPoints(place, day, from, to);
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    if (end - start < LAGAN_SETTINGS.minWindowMinutes * 60 * 1000) continue;
    const mid = new Date((start + end) / 2);
    if (riteFail(place, day, mid, kind, options)) continue;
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

export function saitWindowsForDay(day: string, place: Place, kind: SaitKind, options: SaitOptions = {}): LaganWindow[] {
  const house = kind === "griha" && options.grihaHouse === "old" ? "old" : "new";
  const key = `${place.id}:${day}:${kind}:${house}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const rise = sunriseAt(place, day).getTime();
  const set = sunsetAt(place, day).getTime();
  const windows: LaganWindow[] = [];
  const step = 10 * 60 * 1000;
  let runStart: number | null = null;
  let lastPass: number | null = null;
  for (let time = rise; time < set; time += step) {
    const fail = riteFail(place, day, new Date(time), kind, options);
    if (fail) {
      if (runStart !== null) {
        emitSaitWindow(place, day, kind, runStart, findSaitEdge(place, day, kind, time - step, time, options), windows, options);
        runStart = null;
      }
      continue;
    }
    lastPass = time;
    if (runStart === null) {
      runStart = time === rise ? time : findSaitEdge(place, day, kind, time, time - step, options);
    }
  }
  if (runStart !== null) {
    const end = lastPass !== null && riteFail(place, day, new Date(set), kind, options) ? findSaitEdge(place, day, kind, lastPass, set, options) : set;
    emitSaitWindow(place, day, kind, runStart, end, windows, options);
  }
  cache.set(key, windows);
  return windows;
}

function rowsForSait(day: string, place: Place, kind: SaitKind, options: SaitOptions = {}): MuhuratRow[] {
  const bs = adToBs(day);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(day.slice(5, 7)) - 1];
  return saitWindowsForDay(day, place, kind, options).map((window) => ({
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

export function monthSait(day: string, place: Place, options: SaitOptions = {}) {
  const bs = adToBs(day);
  const adDays = Array.from({ length: new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 0)).getUTCDate() }, (_, index) => `${day.slice(0, 7)}-${String(index + 1).padStart(2, "0")}`).filter((cursor) => {
    try {
      adToBs(cursor);
      return true;
    } catch {
      return false;
    }
  });
  const length = options.calendar === "ad" ? adDays.length : bsMonthLength(bs.year, bs.month);
  const griha: MuhuratRow[] = [];
  const pasni: MuhuratRow[] = [];
  const chuda: MuhuratRow[] = [];
  for (let index = 0; index < length; index += 1) {
    const cursor = options.calendar === "ad"
      ? adDays[index]
      : bsToAd(bs.year, bs.month, index + 1);
    griha.push(...rowsForSait(cursor, place, "griha", options));
    pasni.push(...rowsForSait(cursor, place, "pasni"));
    chuda.push(...rowsForSait(cursor, place, "chuda"));
  }
  return { bsYear: bs.year, bsMonth: bs.month, griha, pasni, chuda };
}
