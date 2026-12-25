import { addDays, weekdayIndex } from "../localtime";
import type { Place } from "../places";
import { RASHIS } from "../rashis";
import {
  KARANA_MOVABLE_NE,
  NAKSHATRAS,
  TITHI_NE,
  VARA_NE,
  YOGA_NE,
  nakshatraIndex,
  norm360,
} from "./constants";
import { grahaPositions, sunriseAt, sunsetAt } from "./ephemeris";
import { adToBs, BS_MONTHS_NE, purnimantaMonthAt } from "./sambat";
import type { buildSaralReport } from "./saral-kundli";

type Saral = ReturnType<typeof buildSaralReport>;

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const YONI_NE = ["अश्व", "गज", "मेष", "सर्प", "श्वान", "मार्जार", "मूषक", "गौ", "महिष", "व्याघ्र", "मृग", "वानर", "नकुल", "सिंह"];
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
const VAIRA = [8, 13, 11, 12, 10, 6, 5, 9, 0, 7, 4, 2, 3, 1];
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_NE = ["देव", "मनुष्य", "राक्षस"];
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
const NADI_NE = ["आद्य", "मध्य", "अन्त्य"];
const RITU = ["वसन्त", "वसन्त", "ग्रीष्म", "ग्रीष्म", "वर्षा", "वर्षा", "शरद", "शरद", "हेमन्त", "हेमन्त", "शिशिर", "शिशिर"];
const GRAHA_SHORT: Record<string, string> = {
  surya: "आ",
  chandra: "चं",
  mangal: "भौ",
  budha: "बु",
  guru: "बृ",
  shukra: "शु",
  shani: "श",
  rahu: "रा",
  ketu: "के",
};
const YOGINI_SHORT: Record<string, string> = {
  mangala: "मं",
  pingala: "पिं",
  dhanya: "धा",
  bhramari: "भ्रा",
  bhadrika: "भ",
  ulka: "उ",
  siddha: "सि",
  sankata: "सं",
};
const ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"];

export function neNum(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

function sunMoon(date: Date) {
  const positions = grahaPositions(date);
  const sun = positions.find((item) => item.id === "surya");
  const moon = positions.find((item) => item.id === "chandra");
  if (!sun || !moon) throw new Error("Missing luminaries");
  return { sun: sun.sidereal, moon: moon.sidereal };
}

function tithiIndex(date: Date) {
  const { sun, moon } = sunMoon(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function yogaIndex(date: Date) {
  const { sun, moon } = sunMoon(date);
  return Math.floor(norm360(sun + moon) / (360 / 27));
}

function karanaIndex(date: Date) {
  const { sun, moon } = sunMoon(date);
  return Math.floor(norm360(moon - sun) / 6);
}

function karanaNe(index: number) {
  if (index === 0) return "किंस्तुघ्न";
  if (index === 57) return "शकुनि";
  if (index === 58) return "चतुष्पाद";
  if (index === 59) return "नाग";
  return KARANA_MOVABLE_NE[(index - 1) % 7];
}

function findEnd(start: Date, indexAt: (date: Date) => number) {
  const initial = indexAt(start);
  let lo = start.getTime();
  let hi = lo + 36 * 60 * 60 * 1000;
  while (indexAt(new Date(hi)) === initial && hi - lo < 3 * 24 * 60 * 60 * 1000) hi += 12 * 60 * 60 * 1000;
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (indexAt(new Date(mid)) === initial) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function ghatiFrom(sunrise: Date, event: Date) {
  const totalPala = Math.max(0, Math.round((event.getTime() - sunrise.getTime()) / 24000));
  return { ghati: Math.floor(totalPala / 60), pala: totalPala % 60 };
}

function ghatiText(value: { ghati: number; pala: number }) {
  return `${neNum(value.ghati)} घटी ${neNum(String(value.pala).padStart(2, "0"))} पला`;
}

function bsLabel(day: string) {
  try {
    const bs = adToBs(day);
    return { year: neNum(bs.year), yearNumber: bs.year, month: BS_MONTHS_NE[bs.month - 1], monthNumber: bs.month, day: neNum(bs.day), ok: true };
  } catch {
    const [year, month, date] = day.split("-").map(Number);
    const afterNewYear = month > 4 || (month === 4 && date >= 14);
    const bsYear = afterNewYear ? year + 57 : year + 56;
    const startYear = afterNewYear ? year : year - 1;
    const elapsed = Math.round((Date.UTC(year, month - 1, date) - Date.UTC(startYear, 3, 14)) / 86400000);
    const bsMonth = Math.min(12, Math.max(1, Math.floor(elapsed / 30.436875) + 1));
    return { year: neNum(bsYear), yearNumber: bsYear, month: BS_MONTHS_NE[bsMonth - 1], monthNumber: bsMonth, day: neNum(date), ok: false };
  }
}

function yearsMonths(years: number) {
  const whole = Math.floor(years + 1e-6);
  const months = Math.round((years - whole) * 12);
  if (months === 12) return { years: whole + 1, months: 0 };
  return { years: whole, months };
}

function splitMonths(total: number) {
  return { years: Math.floor(total / 12), months: total % 12 };
}

function compactYears(years: number, months: number) {
  return months === 0 ? neNum(years) : `${neNum(years)}.${neNum(months)}`;
}

function ymd(years: number) {
  const totalDays = Math.max(0, Math.round(years * 360));
  return {
    years: Math.floor(totalDays / 360),
    months: Math.floor((totalDays % 360) / 30),
    days: totalDays % 30,
  };
}

function balanceLine(fullYears: number, remainingYears: number) {
  const elapsed = ymd(Math.max(0, fullYears - remainingYears));
  const left = ymd(remainingYears);
  return `भुक्त: ${neNum(elapsed.years)} वर्ष ${neNum(elapsed.months)} महिना ${neNum(elapsed.days)} दिन · शेष (भोग्य): ${neNum(left.years)} वर्ष ${neNum(left.months)} महिना ${neNum(left.days)} दिन`;
}

function samanyaColumns(rows: { lord?: string; id?: string; years: number }[], short: (id: string) => string) {
  let running = 0;
  return rows.map((row) => {
    const id = row.lord ?? row.id ?? "";
    const span = yearsMonths(row.years);
    running += span.years * 12 + span.months;
    const age = splitMonths(running);
    return { short: short(id), years: span.years, months: span.months, ageYears: age.years, ageMonths: age.months };
  });
}

function bhuktaColumns(
  rows: { lord?: string; id?: string; years: number; end: string }[],
  balance: number,
  short: (id: string) => string,
) {
  let running = 0;
  return rows.map((row, index) => {
    const id = row.lord ?? row.id ?? "";
    const span = index === 0 ? ymd(balance) : yearsMonths(row.years);
    running += span.years * 12 + span.months;
    const age = splitMonths(running);
    const end = bsLabel(row.end);
    return {
      short: short(id),
      years: span.years,
      months: span.months,
      ageYears: age.years,
      ageMonths: age.months,
      endYear: end.year,
      endMonth: end.monthNumber,
    };
  });
}

export function buildChina(input: {
  date: string;
  time: string;
  when: Date;
  place: Place;
  lagnaRashi: number;
  lagnaDegree: number;
  moonRashi: number;
  moonSidereal: number;
  positions: { id: string; rashi: number; degree: number; retrograde: boolean }[];
  saral: Saral;
}) {
  const sunriseToday = sunriseAt(input.place, input.date);
  const vedicDay = input.when < sunriseToday ? addDays(input.date, -1) : input.date;
  const sunrise = sunriseAt(input.place, vedicDay);
  const sunset = sunsetAt(input.place, vedicDay);
  const nextSunrise = sunriseAt(input.place, addDays(vedicDay, 1));
  const bs = bsLabel(vedicDay);
  const shaka = bs.ok ? neNum(bs.yearNumber - 135) : bs.year;
  const tithi = tithiIndex(input.when);
  const nak = nakshatraIndex(input.moonSidereal);
  const yoga = yogaIndex(input.when);
  const karana = karanaIndex(input.when);
  const tithiEnd = findEnd(input.when, tithiIndex);
  const nakEnd = findEnd(input.when, (date) => nakshatraIndex(sunMoon(date).moon));
  const yogaEnd = findEnd(input.when, yogaIndex);
  const karanaEnd = findEnd(input.when, karanaIndex);
  const sun = input.positions.find((item) => item.id === "surya");
  const lunar = purnimantaMonthAt(input.place, vedicDay);
  const yoni = YONI[nak];
  const lagnaMinutes = Math.round((input.lagnaDegree % 1) * 60);
  const lagnaDeg = Math.floor(input.lagnaDegree);
  const [hour, minute] = input.time.split(":").map(Number);
  const dinaman = ghatiFrom(sunrise, sunset);
  const ratriman = ghatiFrom(sunset, nextSunrise);

  const houses = (startRashi: number) =>
    Array.from({ length: 12 }, (_, house) => {
      const rashi = (startRashi + house) % 12;
      const planets = input.positions
        .filter((graha) => graha.rashi === rashi)
        .map((graha) => `${GRAHA_SHORT[graha.id]}${graha.retrograde || graha.id === "rahu" || graha.id === "ketu" ? "व" : ""}`);
      return { rashi: neNum(rashi + 1), planets };
    });

  return {
    shaka,
    bsYear: bs.year,
    bsMonth: bs.month,
    bsDay: bs.day,
    vara: VARA_NE[weekdayIndex(vedicDay)],
    dayBirth: input.saral.dayBirth,
    ratrau: input.saral.ratrau
      ? { ghati: neNum(input.saral.ratrau.ghati), pala: neNum(input.saral.ratrau.pala.toFixed(0)) }
      : null,
    pratodaya: {
      ghati: neNum(input.saral.pratodaya.ghati),
      pala: neNum(input.saral.pratodaya.pala.toFixed(0)),
    },
    clock: `${neNum(hour)}:${neNum(String(minute).padStart(2, "0"))}`,
    lagna: RASHIS[input.lagnaRashi].ne,
    lagnaDegree: `${neNum(lagnaDeg)}°${neNum(String(lagnaMinutes).padStart(2, "0"))}′`,
    navamsha: RASHIS[input.saral.lagnaNavamsha].ne,
    drekkana: neNum(input.saral.lagnaDrekkana),
    hora: input.saral.lagnaHora.ne.includes("सूर्य") ? "सूर्य" : "चन्द्र",
    lunarMonth: lunar.lunarNe,
    paksha: tithi < 15 ? "शुक्ल" : "कृष्ण",
    tithi: TITHI_NE[tithi],
    tithiEnd: ghatiFrom(sunrise, tithiEnd),
    nextTithi: TITHI_NE[tithiIndex(new Date(tithiEnd.getTime() + 60000))],
    nakshatra: NAKSHATRAS[nak].ne,
    nakshatraEnd: ghatiFrom(sunrise, nakEnd),
    nextNakshatra: NAKSHATRAS[nakshatraIndex(sunMoon(new Date(nakEnd.getTime() + 60000)).moon)].ne,
    bhukta: ghatiText({ ghati: input.saral.bhukta.ghati, pala: Math.round(input.saral.bhukta.pala) }),
    bhogya: ghatiText({ ghati: input.saral.bhogya.ghati, pala: Math.round(input.saral.bhogya.pala) }),
    bhabhoga: ghatiText({ ghati: input.saral.bhabhoga.ghati, pala: Math.round(input.saral.bhabhoga.pala) }),
    yoga: YOGA_NE[yoga],
    yogaEnd: ghatiFrom(sunrise, yogaEnd),
    nextYoga: YOGA_NE[yogaIndex(new Date(yogaEnd.getTime() + 60000))],
    karana: karanaNe(karana),
    karanaEnd: ghatiFrom(sunrise, karanaEnd),
    nextKarana: karanaNe(karanaIndex(new Date(karanaEnd.getTime() + 60000))),
    ayana: input.saral.ayana.ne === "उत्तरायण" ? "उत्तरायणे" : "दक्षिणायणे",
    ritu: RITU[sun?.rashi ?? 0],
    dinaman: ghatiText(dinaman),
    ratriman: ghatiText(ratriman),
    moonRashi: RASHIS[input.moonRashi].ne,
    varna: input.saral.moonCaste.ne,
    yoni: YONI_NE[yoni],
    vaira: YONI_NE[VAIRA[yoni]],
    gana: GANA_NE[GANA[nak]],
    nadi: NADI_NE[NADI[nak]],
    country: input.place.countryNe,
    place: input.place.cityNe,
    pada: neNum(input.saral.pada),
    syllable: input.saral.syllable,
    birthDate: input.date,
    grahas: ORDER.map((id) => {
      const graha = input.positions.find((item) => item.id === id);
      const degree = graha?.degree ?? 0;
      const minutes = Math.round((degree % 1) * 60);
      return {
        short: GRAHA_SHORT[id],
        rashi: neNum((graha?.rashi ?? 0) + 1),
        degree: neNum(Math.floor(degree)),
        minute: neNum(String(minutes === 60 ? 59 : minutes).padStart(2, "0")),
        retro: Boolean(graha && (graha.retrograde || id === "rahu" || id === "ketu")),
      };
    }),
    lagnaChart: houses(input.lagnaRashi),
    moonChart: houses(input.moonRashi),
    tribhagiSamanya: samanyaColumns(input.saral.tribhagi, (id) => GRAHA_SHORT[id] ?? id).map((column) => ({
      short: column.short,
      years: neNum(column.years),
      months: neNum(column.months),
      totalYears: neNum(column.ageYears),
      totalMonths: neNum(column.ageMonths),
    })),
    tribhagiBalance: balanceLine(input.saral.tribhagi[0]?.years ?? 0, input.saral.tribBalance),
    tribhagiBhukta: bhuktaColumns(input.saral.tribhagi, input.saral.tribBalance, (id) => GRAHA_SHORT[id] ?? id).map((column) => ({
      short: column.short,
      years: neNum(column.years),
      months: neNum(column.months),
      totalYears: neNum(column.ageYears),
      totalMonths: neNum(column.ageMonths),
      samvat: `${column.endYear}/${neNum(column.endMonth)}`,
    })),
    yoginiSamanya: samanyaColumns(input.saral.yogini.slice(0, 8), (id) => YOGINI_SHORT[id] ?? id).map((column, index, all) => {
      const cycle1 = all.slice(0, index + 1).reduce((sum, item) => sum + item.years, 0);
      return { short: column.short, years: neNum(column.years), cycle1: neNum(cycle1), cycle2: neNum(cycle1 + 36) };
    }),
    yoginiBalance: balanceLine(input.saral.yogini[0]?.years ?? 0, input.saral.yogBalance),
    yoginiBhukta: bhuktaColumns(input.saral.yogini.slice(0, 8), input.saral.yogBalance, (id) => YOGINI_SHORT[id] ?? id).map((column) => ({
      short: column.short,
      years: compactYears(column.years, column.months),
      cycle1: compactYears(column.ageYears, column.ageMonths),
      cycle2: compactYears(column.ageYears + 36, column.ageMonths),
      samvat: column.endYear,
    })),
    vimshottariSamanya: samanyaColumns(input.saral.vimshottari, (id) => GRAHA_SHORT[id] ?? id).map((column, index, all) => ({
      short: column.short,
      years: neNum(column.years),
      total: neNum(all.slice(0, index + 1).reduce((sum, item) => sum + item.years, 0)),
    })),
  };
}
