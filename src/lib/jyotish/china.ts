import { addDays, weekdayIndex } from "../localtime";
import type { Place } from "../places";
import { RASHIS } from "../rashis";
import {
  GRAHA_EN,
  KARANA_MOVABLE,
  KARANA_MOVABLE_NE,
  NAKSHATRAS,
  TITHI_EN,
  TITHI_NE,
  VARA_EN,
  VARA_NE,
  YOGA_EN,
  YOGA_NE,
  nakshatraIndex,
  norm360,
} from "./constants";
import { grahaPositions, sunriseAt, sunsetAt } from "./ephemeris";
import { ghadiPala, roundedGhadiPala } from "./panchang";
import { adToBs, BS_MONTHS_EN, BS_MONTHS_HI, BS_MONTHS_NE, purnimantaMonthAt } from "./sambat";
import { rituForSunRashi } from "./patro-day-details";
import { HODA_EN, buildSaralReport } from "./saral-kundli";
import { drekkanaSign, horaSign, navamshaPada, navamshaSign } from "./varga";

type Saral = ReturnType<typeof buildSaralReport>;

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const YONI_NE = ["अश्व", "गज", "मेष", "सर्प", "श्वान", "मार्जार", "मूषक", "गौ", "महिष", "व्याघ्र", "मृग", "वानर", "नकुल", "सिंह"];
const YONI_EN = ["Horse", "Elephant", "Sheep", "Serpent", "Dog", "Cat", "Rat", "Cow", "Buffalo", "Tiger", "Deer", "Monkey", "Mongoose", "Lion"];
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
const VAIRA = [8, 13, 11, 12, 10, 6, 5, 9, 0, 7, 4, 2, 3, 1];
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_NE = ["देव", "मनुष्य", "राक्षस"];
const GANA_EN = ["Deva", "Manushya", "Rakshasa"];
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
const NADI_NE = ["आद्य", "मध्य", "अन्त्य"];
const NADI_EN = ["Adi", "Madhya", "Antya"];
const GRAHA_SHORT: Record<string, string> = {
  surya: "आ",
  chandra: "चं",
  mangal: "मौ",
  budha: "बु",
  guru: "बृ",
  shukra: "शु",
  shani: "श",
  rahu: "रा",
  ketu: "के",
};
const GRAHA_SHORT_EN: Record<string, string> = {
  surya: "Su",
  chandra: "Mo",
  mangal: "Ma",
  budha: "Me",
  guru: "Ju",
  shukra: "Ve",
  shani: "Sa",
  rahu: "Ra",
  ketu: "Ke",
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
const YOGINI_EN: Record<string, string> = {
  mangala: "Mangala",
  pingala: "Pingala",
  dhanya: "Dhanya",
  bhramari: "Bhramari",
  bhadrika: "Bhadrika",
  ulka: "Ulka",
  siddha: "Siddha",
  sankata: "Sankata",
};
const GREGORIAN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"];
const SIGN_SECONDS = 30 * 3600;
const CIRCLE_SECONDS = 12 * SIGN_SECONDS;

export function neNum(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

/** Completed-sign spashta: rashi 0–11, amsha 0–29, kala 0–59, vikala 0–59. */
export function spashtaFromSidereal(sidereal: number) {
  const wrapped = norm360(sidereal);
  let total = Math.round(wrapped * 3600);
  if (total >= CIRCLE_SECONDS) total = 0;
  const rashi = Math.floor(total / SIGN_SECONDS);
  const within = total % SIGN_SECONDS;
  return {
    rashi,
    amsha: Math.floor(within / 3600),
    kala: Math.floor((within % 3600) / 60),
    vikala: within % 60,
  };
}

function pad2(value: number) {
  return String(value).padStart(2, "0");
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

function karanaEn(index: number) {
  if (index === 0) return "Kimstughna";
  if (index === 57) return "Shakuni";
  if (index === 58) return "Chatushpada";
  if (index === 59) return "Naga";
  return KARANA_MOVABLE[(index - 1) % 7];
}

function gregorian(day: string) {
  return `${GREGORIAN_MONTHS[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(8))}, ${day.slice(0, 4)}`;
}

function latinGhati(value: { ghati: number; pala: number }) {
  return `${value.ghati} ghati ${String(value.pala).padStart(2, "0")} pala`;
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
  const value = ghadiPala(sunrise, event);
  return { ghati: value.ghadi, pala: value.pala };
}

function carriedGhati(value: { ghati: number; pala: number }) {
  const carried = roundedGhadiPala(value.ghati * 60 + value.pala);
  return { ghati: carried.ghadi, pala: carried.pala };
}

function ghatiText(value: { ghati: number; pala: number }) {
  return `${neNum(value.ghati)} घटी ${neNum(String(value.pala).padStart(2, "0"))} पला`;
}

function bsLabel(day: string) {
  try {
    const bs = adToBs(day);
    return { year: neNum(bs.year), yearNumber: bs.year, month: BS_MONTHS_NE[bs.month - 1], monthNumber: bs.month, day: neNum(bs.day), dayNumber: bs.day, ok: true, monthEn: BS_MONTHS_EN[bs.month - 1] };
  } catch {
    const [year, month, date] = day.split("-").map(Number);
    const afterNewYear = month > 4 || (month === 4 && date >= 14);
    const bsYear = afterNewYear ? year + 57 : year + 56;
    const startYear = afterNewYear ? year : year - 1;
    const elapsed = Math.round((Date.UTC(year, month - 1, date) - Date.UTC(startYear, 3, 14)) / 86400000);
    const bsMonth = Math.min(12, Math.max(1, Math.floor(elapsed / 30.436875) + 1));
    return { year: neNum(bsYear), yearNumber: bsYear, month: BS_MONTHS_NE[bsMonth - 1], monthNumber: bsMonth, day: neNum(date), dayNumber: date, ok: false, monthEn: BS_MONTHS_EN[bsMonth - 1] };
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

function balanceLineEn(fullYears: number, remainingYears: number) {
  const elapsed = ymd(Math.max(0, fullYears - remainingYears));
  const left = ymd(remainingYears);
  return `Elapsed: ${elapsed.years}y ${elapsed.months}m ${elapsed.days}d · Remaining: ${left.years}y ${left.months}m ${left.days}d`;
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

function bsPeriod(day: string) {
  try {
    const bs = adToBs(day);
    const ne = `${neNum(bs.year)} ${BS_MONTHS_NE[bs.month - 1]} ${neNum(bs.day)} गते`;
    const hi = `${neNum(bs.year)} ${BS_MONTHS_HI[bs.month - 1]} ${neNum(bs.day)}`;
    const en = `${bs.day} ${BS_MONTHS_EN[bs.month - 1]} ${bs.year}`;
    return { ne, hi, en };
  } catch {
    return { ne: `${neNum(day)} ईस्वी`, hi: `${neNum(day)} ई.`, en: day };
  }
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
      endAd: gregorian(row.end),
      endIso: row.end,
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
  positions: { id: string; rashi: number; degree: number; retrograde: boolean; sidereal?: number }[];
  saral: Saral;
}) {
  const sunriseToday = sunriseAt(input.place, input.date);
  const vedicDay = input.when < sunriseToday ? addDays(input.date, -1) : input.date;
  const sunrise = sunriseAt(input.place, vedicDay);
  const sunset = sunsetAt(input.place, vedicDay);
  const nextSunrise = sunriseAt(input.place, addDays(vedicDay, 1));
  const bs = bsLabel(vedicDay);
  const shakaYear = bs.yearNumber - 135;
  const shaka = neNum(shakaYear);
  const birthTithi = tithiIndex(input.when);
  const nak = nakshatraIndex(input.moonSidereal);
  const birthYoga = yogaIndex(input.when);
  const birthKarana = karanaIndex(input.when);
  const tithi = tithiIndex(sunrise);
  const udayaNak = nakshatraIndex(sunMoon(sunrise).moon);
  const yoga = yogaIndex(sunrise);
  const karana = karanaIndex(sunrise);
  const tithiEnd = findEnd(sunrise, tithiIndex);
  const nakEnd = findEnd(sunrise, (date) => nakshatraIndex(sunMoon(date).moon));
  const yogaEnd = findEnd(sunrise, yogaIndex);
  const karanaEnd = findEnd(sunrise, karanaIndex);
  const ishta = ghatiFrom(sunrise, input.when);
  const choice = (end: Date) => (input.when.getTime() >= end.getTime() ? "para" : "tasya");
  const tithiChoice = choice(tithiEnd);
  const nakChoice = choice(nakEnd);
  const yogaChoice = choice(yogaEnd);
  const karanaChoice = choice(karanaEnd);
  const sun = input.positions.find((item) => item.id === "surya");
  const lunar = purnimantaMonthAt(input.place, vedicDay);
  const yoni = YONI[nak];
  const lagnaArcMinutes = Math.min(30 * 60 - 1, Math.round(input.lagnaDegree * 60));
  const lagnaDeg = Math.floor(lagnaArcMinutes / 60);
  const lagnaMinutes = lagnaArcMinutes % 60;
  const [hour, minute] = input.time.split(":").map(Number);
  const dinaman = ghatiFrom(sunrise, sunset);
  const ratriman = ghatiFrom(sunset, nextSunrise);

  const mark = (graha: (typeof input.positions)[number], short: Record<string, string>, retro: string) =>
    `${short[graha.id]}${graha.retrograde || graha.id === "rahu" || graha.id === "ketu" ? retro : ""}`;
  const degreeLabel = (graha: (typeof input.positions)[number], nepali: boolean) => {
    const sidereal = graha.sidereal ?? graha.rashi * 30 + graha.degree;
    const spashta = spashtaFromSidereal(sidereal);
    const amsha = nepali ? neNum(spashta.amsha) : String(spashta.amsha);
    const kala = nepali ? neNum(pad2(spashta.kala)) : pad2(spashta.kala);
    return `${amsha}°${kala}′`;
  };
  const houses = (startRashi: number, signOf: (graha: (typeof input.positions)[number]) => number = (graha) => graha.rashi) =>
    Array.from({ length: 12 }, (_, house) => {
      const rashi = (startRashi + house) % 12;
      const occupants = input.positions.filter((graha) => signOf(graha) === rashi);
      return {
        house: neNum(house + 1),
        houseEn: String(house + 1),
        rashi: neNum(rashi + 1),
        rashiNumber: String(rashi + 1),
        rashiEn: RASHIS[rashi].en,
        planets: occupants.map((graha) => mark(graha, GRAHA_SHORT, "व")),
        planetsEn: occupants.map((graha) => mark(graha, GRAHA_SHORT_EN, "R")),
      };
    });
  const lagnaDegreeNe = `${neNum(lagnaDeg)}°${neNum(String(lagnaMinutes).padStart(2, "0"))}′`;
  const lagnaDegreeLatin = `${lagnaDeg}°${String(lagnaMinutes).padStart(2, "0")}′`;
  const amshaHouses = houses(input.lagnaRashi).map((house, index) => {
    const rashi = (input.lagnaRashi + index) % 12;
    const occupants = input.positions.filter((graha) => graha.rashi === rashi);
    const planets = occupants.map((graha) => `${mark(graha, GRAHA_SHORT, "व")} ${degreeLabel(graha, true)}`);
    const planetsEn = occupants.map((graha) => `${mark(graha, GRAHA_SHORT_EN, "R")} ${degreeLabel(graha, false)}`);
    if (index === 0) {
      planets.unshift(`ल ${lagnaDegreeNe}`);
      planetsEn.unshift(`La ${lagnaDegreeLatin}`);
    }
    return { ...house, planets, planetsEn, stack: true };
  });

  const tithiEndGhati = ghatiFrom(sunrise, tithiEnd);
  const nakEndGhati = ghatiFrom(sunrise, nakEnd);
  const yogaEndGhati = ghatiFrom(sunrise, yogaEnd);
  const karanaEndGhati = ghatiFrom(sunrise, karanaEnd);
  const birthTithiEnd = findEnd(input.when, tithiIndex);
  const birthNakEnd = findEnd(input.when, (date) => nakshatraIndex(sunMoon(date).moon));
  const birthYogaEnd = findEnd(input.when, yogaIndex);
  const birthKaranaEnd = findEnd(input.when, karanaIndex);
  const tithiNumber = (index: number) => (index % 15) + 1;
  const ratrauGhati = input.saral.dayBirth ? null : ghatiFrom(sunset, input.when);
  const nextBirthTithi = tithiIndex(new Date(birthTithiEnd.getTime() + 60000));
  const nextBirthNak = nakshatraIndex(sunMoon(new Date(birthNakEnd.getTime() + 60000)).moon);
  const nextBirthYoga = yogaIndex(new Date(birthYogaEnd.getTime() + 60000));
  const nextBirthKarana = karanaIndex(new Date(birthKaranaEnd.getTime() + 60000));
  const ghatiNe = (value: { ghati: number; pala: number }) => `${neNum(value.ghati)} घडी ${neNum(String(value.pala).padStart(2, "0"))} पला`;
  const compareNe = (label: string, name: string, end: { ghati: number; pala: number }, result: "para" | "tasya") =>
    `उदय ${label} ${name} ${ghatiNe(end)} सम्म; इष्टकाल ${ghatiNe(ishta)} → ${result === "para" ? "पर" : "तस्य"}`;
  const compareEn = (label: string, name: string, end: { ghati: number; pala: number }, result: "para" | "tasya") =>
    `Udaya ${label} ${name} until ${latinGhati(end)}; ishtakala ${latinGhati(ishta)} → ${result}`;
  const padaIndex0 = Math.max(0, input.saral.pada - 1);

  return {
    shaka,
    shakaEn: String(shakaYear),
    bsYear: bs.year,
    bsYearEn: String(bs.yearNumber),
    bsMonth: bs.month,
    bsMonthEn: bs.monthEn,
    bsDay: bs.day,
    bsDayEn: String(bs.dayNumber),
    vara: VARA_NE[weekdayIndex(vedicDay)],
    varaEn: VARA_EN[weekdayIndex(vedicDay)],
    dayBirth: input.saral.dayBirth,
    ratrau: ratrauGhati
      ? { ghati: neNum(ratrauGhati.ghati), pala: neNum(String(ratrauGhati.pala).padStart(2, "0")) }
      : null,
    ratrauEn: ratrauGhati
      ? { ghati: String(ratrauGhati.ghati), pala: String(ratrauGhati.pala).padStart(2, "0") }
      : null,
    pratodaya: {
      ghati: neNum(ishta.ghati),
      pala: neNum(String(ishta.pala).padStart(2, "0")),
    },
    pratodayaEn: {
      ghati: String(ishta.ghati),
      pala: String(ishta.pala).padStart(2, "0"),
    },
    ishta,
    clock: `${neNum(hour)}:${neNum(String(minute).padStart(2, "0"))}`,
    clockEn: input.time,
    lagna: RASHIS[input.lagnaRashi].ne,
    lagnaEn: RASHIS[input.lagnaRashi].en,
    lagnaDegree: lagnaDegreeNe,
    lagnaDegreeEn: lagnaDegreeLatin,
    navamsha: RASHIS[input.saral.lagnaNavamsha].ne,
    navamshaEn: RASHIS[input.saral.lagnaNavamsha].en,
    navamshaPada: neNum(navamshaPada(input.lagnaDegree)),
    navamshaPadaEn: String(navamshaPada(input.lagnaDegree)),
    drekkana: neNum(input.saral.lagnaDrekkana),
    drekkanaEn: String(input.saral.lagnaDrekkana),
    hora: input.saral.lagnaHora.ne.includes("सूर्य") ? "सूर्य" : "चन्द्र",
    horaEn: input.saral.lagnaHora.en.includes("Sun") ? "Sun" : "Moon",
    lunarMonth: lunar.lunarNe,
    lunarMonthEn: lunar.lunarEn,
    paksha: birthTithi < 15 ? "शुक्ल" : "कृष्ण",
    pakshaEn: birthTithi < 15 ? "Shukla" : "Krishna",
    udayaPaksha: tithi < 15 ? "शुक्ल" : "कृष्ण",
    udayaPakshaEn: tithi < 15 ? "Shukla" : "Krishna",
    udayaTithi: neNum(tithiNumber(tithi)),
    udayaTithiEn: String(tithiNumber(tithi)),
    udayaTithiName: TITHI_NE[tithi],
    udayaTithiNameEn: TITHI_EN[tithi],
    udayaNakshatra: NAKSHATRAS[udayaNak].ne,
    udayaNakshatraEn: NAKSHATRAS[udayaNak].en,
    udayaYoga: YOGA_NE[yoga],
    udayaYogaEn: YOGA_EN[yoga],
    udayaKarana: karanaNe(karana),
    udayaKaranaEn: karanaEn(karana),
    tithi: neNum(tithiNumber(birthTithi)),
    tithiEn: String(tithiNumber(birthTithi)),
    tithiEnd: tithiEndGhati,
    tithiEndEn: latinGhati(tithiEndGhati),
    nextTithi: neNum(tithiNumber(nextBirthTithi)),
    nextTithiEn: String(tithiNumber(nextBirthTithi)),
    birthTithi: TITHI_NE[birthTithi],
    birthTithiEn: TITHI_EN[birthTithi],
    tithiChoice,
    tithiCompareNe: compareNe("तिथि", neNum(tithiNumber(tithi)), tithiEndGhati, tithiChoice),
    tithiCompareEn: compareEn("tithi", String(tithiNumber(tithi)), tithiEndGhati, tithiChoice),
    nakshatra: NAKSHATRAS[nak].ne,
    nakshatraEn: NAKSHATRAS[nak].en,
    nakshatraEnd: nakEndGhati,
    nakshatraEndEn: latinGhati(nakEndGhati),
    nextNakshatra: NAKSHATRAS[nextBirthNak].ne,
    nextNakshatraEn: NAKSHATRAS[nextBirthNak].en,
    birthNakshatra: NAKSHATRAS[nak].ne,
    birthNakshatraEn: NAKSHATRAS[nak].en,
    nakChoice,
    nakCompareNe: compareNe("नक्षत्र", NAKSHATRAS[udayaNak].ne, nakEndGhati, nakChoice),
    nakCompareEn: compareEn("nakshatra", NAKSHATRAS[udayaNak].en, nakEndGhati, nakChoice),
    bhukta: ghatiText(carriedGhati(input.saral.bhukta)),
    bhogya: ghatiText(carriedGhati(input.saral.bhogya)),
    bhabhoga: ghatiText(carriedGhati(input.saral.bhabhoga)),
    bhuktaParts: carriedGhati(input.saral.bhukta),
    bhogyaParts: carriedGhati(input.saral.bhogya),
    bhabhogaParts: carriedGhati(input.saral.bhabhoga),
    bhuktaEn: latinGhati(carriedGhati(input.saral.bhukta)),
    bhogyaEn: latinGhati(carriedGhati(input.saral.bhogya)),
    bhabhogaEn: latinGhati(carriedGhati(input.saral.bhabhoga)),
    yoga: YOGA_NE[birthYoga],
    yogaEn: YOGA_EN[birthYoga],
    yogaEnd: yogaEndGhati,
    yogaEndEn: latinGhati(yogaEndGhati),
    nextYoga: YOGA_NE[nextBirthYoga],
    nextYogaEn: YOGA_EN[nextBirthYoga],
    birthYoga: YOGA_NE[birthYoga],
    birthYogaEn: YOGA_EN[birthYoga],
    yogaChoice,
    yogaCompareNe: compareNe("योग", YOGA_NE[yoga], yogaEndGhati, yogaChoice),
    yogaCompareEn: compareEn("yoga", YOGA_EN[yoga], yogaEndGhati, yogaChoice),
    karana: karanaNe(birthKarana),
    karanaEn: karanaEn(birthKarana),
    karanaEnd: karanaEndGhati,
    karanaEndEn: latinGhati(karanaEndGhati),
    nextKarana: karanaNe(nextBirthKarana),
    nextKaranaEn: karanaEn(nextBirthKarana),
    birthKarana: karanaNe(birthKarana),
    birthKaranaEn: karanaEn(birthKarana),
    karanaChoice,
    karanaCompareNe: compareNe("करण", karanaNe(karana), karanaEndGhati, karanaChoice),
    karanaCompareEn: compareEn("karana", karanaEn(karana), karanaEndGhati, karanaChoice),
    ayana: input.saral.ayana.ne === "उत्तरायण" ? "उत्तरायणे" : "दक्षिणायणे",
    ayanaEn: input.saral.ayana.en,
    ritu: rituForSunRashi(sun?.rashi ?? 0).ne,
    rituEn: rituForSunRashi(sun?.rashi ?? 0).en,
    dinaman: ghatiText(dinaman),
    ratriman: ghatiText(ratriman),
    dinamanEn: latinGhati(dinaman),
    ratrimanEn: latinGhati(ratriman),
    moonRashi: RASHIS[input.moonRashi].ne,
    moonRashiEn: RASHIS[input.moonRashi].en,
    varna: input.saral.moonCaste.ne,
    varnaEn: input.saral.moonCaste.en,
    yoni: YONI_NE[yoni],
    yoniEn: YONI_EN[yoni],
    vaira: YONI_NE[VAIRA[yoni]],
    vairaEn: YONI_EN[VAIRA[yoni]],
    gana: GANA_NE[GANA[nak]],
    ganaEn: GANA_EN[GANA[nak]],
    nadi: NADI_NE[NADI[nak]],
    nadiEn: NADI_EN[NADI[nak]],
    country: input.place.countryNe,
    countryEn: input.place.country,
    place: input.place.cityNe,
    placeEn: input.place.city,
    pada: neNum(input.saral.pada),
    padaEn: String(input.saral.pada),
    syllable: input.saral.syllable,
    syllableEn: HODA_EN[nak][padaIndex0],
    birthDate: vedicDay,
    birthDateEn: gregorian(vedicDay),
    clockDate: input.date,
    clockDateEn: gregorian(input.date),
    vedicDayEn: gregorian(vedicDay),
    clockDateDiffers: vedicDay !== input.date,
    grahas: ORDER.map((id) => {
      const graha = input.positions.find((item) => item.id === id);
      const sidereal = graha?.sidereal ?? (graha ? graha.rashi * 30 + graha.degree : 0);
      const spashta = spashtaFromSidereal(sidereal);
      return {
        id,
        short: GRAHA_SHORT[id],
        shortEn: GRAHA_SHORT_EN[id],
        nameEn: GRAHA_EN[id],
        rashi: neNum(spashta.rashi),
        rashiEn: String(spashta.rashi),
        degree: neNum(pad2(spashta.amsha)),
        degreeEn: pad2(spashta.amsha),
        minute: neNum(pad2(spashta.kala)),
        minuteEn: pad2(spashta.kala),
        second: neNum(pad2(spashta.vikala)),
        secondEn: pad2(spashta.vikala),
        retro: Boolean(graha && (graha.retrograde || id === "rahu" || id === "ketu")),
      };
    }),
    lagnaChart: houses(input.lagnaRashi),
    moonChart: houses(input.moonRashi),
    horaChart: houses(horaSign(input.lagnaRashi, input.lagnaDegree), (graha) => horaSign(graha.rashi, graha.degree)),
    drekkanaChart: houses(drekkanaSign(input.lagnaRashi, input.lagnaDegree), (graha) => drekkanaSign(graha.rashi, graha.degree)),
    amshaChart: amshaHouses,
    navamshaChart: houses(navamshaSign(input.lagnaRashi, input.lagnaDegree), (graha) => navamshaSign(graha.rashi, graha.degree)),
    tribhagiSamanya: samanyaColumns(input.saral.tribhagi, (id) => GRAHA_SHORT[id] ?? id).map((column, index) => ({
      short: column.short,
      shortEn: GRAHA_SHORT_EN[input.saral.tribhagi[index].lord] ?? column.short,
      nameEn: GRAHA_EN[input.saral.tribhagi[index].lord] ?? column.short,
      years: neNum(column.years),
      months: neNum(column.months),
      yearsEn: String(column.years),
      monthsEn: String(column.months),
      totalYears: neNum(column.ageYears),
      totalMonths: neNum(column.ageMonths),
      totalYearsEn: String(column.ageYears),
      totalMonthsEn: String(column.ageMonths),
    })),
    tribhagiBalance: balanceLine(input.saral.tribhagi[0]?.years ?? 0, input.saral.tribBalance),
    tribhagiBalanceEn: balanceLineEn(input.saral.tribhagi[0]?.years ?? 0, input.saral.tribBalance),
    tribhagiBhukta: bhuktaColumns(input.saral.tribhagi, input.saral.tribBalance, (id) => GRAHA_SHORT[id] ?? id).map((column, index) => ({
      short: column.short,
      shortEn: GRAHA_SHORT_EN[input.saral.tribhagi[index].lord] ?? column.short,
      nameEn: GRAHA_EN[input.saral.tribhagi[index].lord] ?? column.short,
      years: neNum(column.years),
      months: neNum(column.months),
      yearsEn: String(column.years),
      monthsEn: String(column.months),
      totalYears: neNum(column.ageYears),
      totalMonths: neNum(column.ageMonths),
      totalYearsEn: String(column.ageYears),
      totalMonthsEn: String(column.ageMonths),
      samvat: `${column.endYear}/${neNum(column.endMonth)}`,
      endAd: column.endAd,
      endIso: column.endIso,
    })),
    yoginiSamanya: samanyaColumns(input.saral.yogini.slice(0, 8), (id) => YOGINI_SHORT[id] ?? id).map((column, index, all) => {
      const cycle1 = all.slice(0, index + 1).reduce((sum, item) => sum + item.years, 0);
      const id = input.saral.yogini[index].id;
      return {
        short: column.short,
        nameEn: YOGINI_EN[id] ?? id,
        years: neNum(column.years),
        yearsEn: String(column.years),
        cycle1: neNum(cycle1),
        cycle1En: String(cycle1),
        cycle2: neNum(cycle1 + 36),
        cycle2En: String(cycle1 + 36),
      };
    }),
    yoginiBalance: balanceLine(input.saral.yogini[0]?.years ?? 0, input.saral.yogBalance),
    yoginiBalanceEn: balanceLineEn(input.saral.yogini[0]?.years ?? 0, input.saral.yogBalance),
    yoginiBhukta: bhuktaColumns(input.saral.yogini.slice(0, 8), input.saral.yogBalance, (id) => YOGINI_SHORT[id] ?? id).map((column, index) => ({
      short: column.short,
      nameEn: YOGINI_EN[input.saral.yogini[index].id] ?? input.saral.yogini[index].id,
      years: compactYears(column.years, column.months),
      yearsEn: column.months === 0 ? String(column.years) : `${column.years}.${column.months}`,
      cycle1: compactYears(column.ageYears, column.ageMonths),
      cycle1En: column.ageMonths === 0 ? String(column.ageYears) : `${column.ageYears}.${column.ageMonths}`,
      cycle2: compactYears(column.ageYears + 36, column.ageMonths),
      cycle2En: column.ageMonths === 0 ? String(column.ageYears + 36) : `${column.ageYears + 36}.${column.ageMonths}`,
      samvat: column.endYear,
      endAd: column.endAd,
      endIso: column.endIso,
    })),
    vimshottariSamanya: samanyaColumns(input.saral.vimshottari, (id) => GRAHA_SHORT[id] ?? id).map((column, index, all) => ({
      short: column.short,
      shortEn: GRAHA_SHORT_EN[input.saral.vimshottari[index].lord] ?? column.short,
      nameEn: GRAHA_EN[input.saral.vimshottari[index].lord] ?? column.short,
      years: neNum(column.years),
      yearsEn: String(column.years),
      total: neNum(all.slice(0, index + 1).reduce((sum, item) => sum + item.years, 0)),
      totalEn: String(all.slice(0, index + 1).reduce((sum, item) => sum + item.years, 0)),
    })),
    vimshottariBalance: balanceLine(input.saral.vimshottari[0]?.years ?? 0, input.saral.vimBalance),
    vimshottariBalanceEn: balanceLineEn(input.saral.vimshottari[0]?.years ?? 0, input.saral.vimBalance),
    vimshottariBhukta: bhuktaColumns(input.saral.vimshottari, input.saral.vimBalance, (id) => GRAHA_SHORT[id] ?? id).map((column, index) => ({
      short: column.short,
      shortEn: GRAHA_SHORT_EN[input.saral.vimshottari[index].lord] ?? column.short,
      nameEn: GRAHA_EN[input.saral.vimshottari[index].lord] ?? column.short,
      years: neNum(column.years),
      months: neNum(column.months),
      yearsEn: String(column.years),
      monthsEn: String(column.months),
      totalYears: neNum(column.ageYears),
      totalMonths: neNum(column.ageMonths),
      samvat: `${column.endYear}/${neNum(column.endMonth)}`,
      endAd: column.endAd,
      endIso: column.endIso,
    })),
    vimshottariPeriods: input.saral.vimshottari.map((maha) => ({
      lord: maha.lord,
      short: GRAHA_SHORT[maha.lord] ?? maha.lord,
      nameEn: GRAHA_EN[maha.lord] ?? maha.lord,
      startNe: bsPeriod(maha.start).ne,
      endNe: bsPeriod(maha.end).ne,
      startHi: bsPeriod(maha.start).hi,
      endHi: bsPeriod(maha.end).hi,
      startEn: bsPeriod(maha.start).en,
      endEn: bsPeriod(maha.end).en,
      current: maha.lord === input.saral.currentVim.lord && maha.start === input.saral.currentVim.start,
      antardashas: maha.antardashas.map((antar) => ({
        lord: antar.lord,
        short: GRAHA_SHORT[antar.lord] ?? antar.lord,
        nameEn: GRAHA_EN[antar.lord] ?? antar.lord,
        startNe: bsPeriod(antar.start).ne,
        endNe: bsPeriod(antar.end).ne,
        startHi: bsPeriod(antar.start).hi,
        endHi: bsPeriod(antar.end).hi,
        startEn: bsPeriod(antar.start).en,
        endEn: bsPeriod(antar.end).en,
        current: maha.lord === input.saral.currentVim.lord && maha.start === input.saral.currentVim.start
          && antar.lord === input.saral.currentAntar.lord && antar.start === input.saral.currentAntar.start,
      })),
    })),
  };
}
