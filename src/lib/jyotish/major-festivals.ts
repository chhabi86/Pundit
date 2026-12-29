import { addDays, localDate, weekdayIndex } from "../localtime";
import type { Place } from "../places";
import { NAKSHATRAS, TITHI_EN, TITHI_NE, nakshatraIndex, norm360 } from "./constants";
import { sunriseAt, sunsetAt, sunMoonSidereal } from "./ephemeris";
import { isAdhikaMasa } from "./lagan";
import { BS_END_YEAR, BS_START_YEAR } from "./bs-calendar";
import { AD_TABLE_END, AD_TABLE_START, formatGregorian } from "../patro-day";
import { BS_MONTHS_HI, BS_MONTHS_NE, adToBs, bsMonthLength, bsToAd, purnimantaMonthAt } from "./sambat";

export type FestivalRule = "udaya" | "nishita" | "pradosh" | "sankranti" | "solar" | "lhosar";

export type FestivalOccurrence = {
  id: string;
  nameEn: string;
  nameNe: string;
  major: boolean;
  day: string;
  rule: FestivalRule;
  ruleEn: string;
  ruleNe: string;
  monthKey: string;
  tithi?: number;
};

type LunarRule = {
  id: string;
  nameEn: string;
  nameNe: string;
  major?: boolean;
  month: string;
  tithi: number;
  observance?: "udaya" | "nishita" | "pradosh" | "janmashtami-smarta" | "janmashtami-vaishnava";
};

const LUNAR_EN = ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwin", "Kartik", "Margashirsha", "Pausha", "Magha", "Phalguna"];
const LUNAR_NE = ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"];
const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_NE = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
const WEEKDAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const LUNAR: LunarRule[] = [
  { id: "samvatsara", nameEn: "Hindu New Year (Chaitra Shukla Pratipada)", nameNe: "संवत्सरारम्भ", month: "Chaitra", tithi: 0 },
  { id: "matsya", nameEn: "Matsya Jayanti", nameNe: "मत्स्य जयन्ती", month: "Chaitra", tithi: 2 },
  { id: "ram-navami", nameEn: "Rama Navami", nameNe: "श्रीरामनवमी", major: true, month: "Chaitra", tithi: 8 },
  { id: "mahavir", nameEn: "Mahavir Jayanti", nameNe: "महावीर जयन्ती", month: "Chaitra", tithi: 12 },
  { id: "hanuman", nameEn: "Hanuman Jayanti", nameNe: "हनुमान जयन्ती", month: "Chaitra", tithi: 14 },
  { id: "mata-tirtha", nameEn: "Mata Tirtha Aunsi (Mother's Day)", nameNe: "मातातीर्थ औंसी", major: true, month: "Vaishakha", tithi: 29 },
  { id: "parashuram", nameEn: "Parashuram Jayanti", nameNe: "परशुराम जयन्ती", month: "Vaishakha", tithi: 2 },
  { id: "akshaya", nameEn: "Akshaya Tritiya", nameNe: "अक्षय तृतीया", major: true, month: "Vaishakha", tithi: 2 },
  { id: "shankara", nameEn: "Shankaracharya Jayanti", nameNe: "शंकराचार्य जयन्ती", month: "Vaishakha", tithi: 4 },
  { id: "narasimha", nameEn: "Narasimha Jayanti", nameNe: "नृसिंह जयन्ती", month: "Vaishakha", tithi: 13 },
  { id: "kurma", nameEn: "Kurma Jayanti", nameNe: "कूर्म जयन्ती", month: "Vaishakha", tithi: 14 },
  { id: "buddha", nameEn: "Chandi Purnima / Buddha Jayanti", nameNe: "चण्डीपूर्णिमा / बुद्ध जयन्ती", major: true, month: "Vaishakha", tithi: 14 },
  { id: "narada", nameEn: "Narada Jayanti", nameNe: "नारद जयन्ती", month: "Jyeshtha", tithi: 15 },
  { id: "vat-savitri", nameEn: "Vat Savitri / Shani Jayanti", nameNe: "वटसावित्री / शनि जयन्ती", month: "Jyeshtha", tithi: 29 },
  { id: "gayatri", nameEn: "Gayatri Jayanti", nameNe: "गायत्री जयन्ती", month: "Jyeshtha", tithi: 10 },
  { id: "kabir", nameEn: "Kabir Jayanti", nameNe: "कबीर जयन्ती", month: "Jyeshtha", tithi: 14 },
  { id: "guru-purnima", nameEn: "Vyasa Puja / Guru Purnima", nameNe: "व्यासपूजा / गुरु पूर्णिमा", major: true, month: "Ashadha", tithi: 14 },
  { id: "nag-panchami", nameEn: "Nag Panchami", nameNe: "नागपञ्चमी", major: true, month: "Shravana", tithi: 4 },
  { id: "kalki", nameEn: "Kalki Jayanti", nameNe: "कल्की जयन्ती", month: "Shravana", tithi: 5 },
  { id: "hayagriva", nameEn: "Hayagriva Jayanti", nameNe: "हयग्रीव जयन्ती", month: "Shravana", tithi: 14 },
  { id: "janai", nameEn: "Janai Purnima / Raksha Bandhan", nameNe: "जनैपूर्णिमा / रक्षाबन्धन", major: true, month: "Shravana", tithi: 14 },
  { id: "balaram", nameEn: "Balaram Jayanti", nameNe: "बलराम जयन्ती", month: "Shravana", tithi: 14 },
  { id: "gai-jatra", nameEn: "Gai Jatra", nameNe: "गाईजात्रा", month: "Bhadrapada", tithi: 15 },
  { id: "janmashtami-smarta", nameEn: "Krishna Janmashtami (Smarta)", nameNe: "कृष्णाष्टमी व्रत (स्मार्त)", major: true, month: "Bhadrapada", tithi: 22, observance: "janmashtami-smarta" },
  { id: "janmashtami-vaishnava", nameEn: "Krishna Janmashtami (Vaishnava)", nameNe: "श्रीकृष्ण जयन्ती (वैष्णव)", major: true, month: "Bhadrapada", tithi: 22, observance: "janmashtami-vaishnava" },
  { id: "kushe", nameEn: "Kushe Aunsi (Father's Day)", nameNe: "कुशे औंसी", major: true, month: "Bhadrapada", tithi: 29 },
  { id: "teej", nameEn: "Haritalika Teej", nameNe: "हरितालिका तीज", major: true, month: "Bhadrapada", tithi: 2 },
  { id: "varaha", nameEn: "Varaha Jayanti", nameNe: "वराह जयन्ती", month: "Bhadrapada", tithi: 2 },
  { id: "ganesh", nameEn: "Ganesh Chaturthi", nameNe: "गणेश चौथी", month: "Bhadrapada", tithi: 3 },
  { id: "rishi", nameEn: "Rishi Panchami", nameNe: "ऋषि पञ्चमी", major: true, month: "Bhadrapada", tithi: 4 },
  { id: "vamana", nameEn: "Vamana Dwadashi", nameNe: "वामन द्वादशी", month: "Bhadrapada", tithi: 11 },
  { id: "ananta", nameEn: "Ananta Chaturdashi", nameNe: "अनन्त चतुर्दशी", month: "Bhadrapada", tithi: 13 },
  { id: "shraddha-start", nameEn: "Shraddha begins", nameNe: "श्राद्धारम्भ / सोह्रश्राद्ध आरम्भ", month: "Ashwin", tithi: 15 },
  { id: "pitri", nameEn: "Pitri Visarjan (Shraddha ends)", nameNe: "पितृविसर्जनम्", month: "Ashwin", tithi: 29 },
  { id: "ghatasthapana", nameEn: "Ghatasthapana", nameNe: "घटस्थापना", major: true, month: "Ashwin", tithi: 0 },
  { id: "fulpati", nameEn: "Fulpati", nameNe: "फूलपाती", major: true, month: "Ashwin", tithi: 6 },
  { id: "maha-ashtami", nameEn: "Maha Ashtami", nameNe: "महाअष्टमी", major: true, month: "Ashwin", tithi: 7 },
  { id: "maha-navami", nameEn: "Maha Navami", nameNe: "महानवमी", major: true, month: "Ashwin", tithi: 8 },
  { id: "dashami", nameEn: "Vijaya Dashami / Madhvacharya Jayanti", nameNe: "विजयादशमी / माधवाचार्य जयन्ती", major: true, month: "Ashwin", tithi: 9 },
  { id: "kojagrat", nameEn: "Kojagrat Purnima / Valmiki Jayanti", nameNe: "कोजाग्रत पूर्णिमा / वाल्मिकी जयन्ती", major: true, month: "Ashwin", tithi: 14, observance: "nishita" },
  { id: "kag", nameEn: "Dhanteras / Kag Tihar", nameNe: "धन्वन्तरी जयन्ती / काग तिहार", major: true, month: "Kartik", tithi: 27 },
  { id: "kukur", nameEn: "Narak Chaturdashi / Kukur Tihar", nameNe: "नरक चतुर्दशी / कुकुर तिहार", major: true, month: "Kartik", tithi: 28 },
  { id: "laxmi", nameEn: "Laxmi Puja (Deepawali)", nameNe: "लक्ष्मीपूजा", major: true, month: "Kartik", tithi: 29, observance: "pradosh" },
  { id: "govardhan", nameEn: "Govardhan Puja / Gai Puja", nameNe: "गोवर्धन / गाई पूजा", major: true, month: "Kartik", tithi: 0 },
  { id: "bhai", nameEn: "Bhai Tika", nameNe: "भाइटिका", major: true, month: "Kartik", tithi: 1 },
  { id: "chhath", nameEn: "Chhath Parva", nameNe: "छठ पर्व", major: true, month: "Kartik", tithi: 5 },
  { id: "gopashtami", nameEn: "Gopashtami", nameNe: "गोपाष्टमी", month: "Kartik", tithi: 7 },
  { id: "kushmanda", nameEn: "Kushmanda Navami", nameNe: "कुष्माण्ड नवमी", month: "Kartik", tithi: 8 },
  { id: "nanak", nameEn: "Guru Nanak Jayanti / Nimbarkacharya Jayanti", nameNe: "गुरुनानक जयन्ती / निम्बार्काचार्य जयन्ती", month: "Kartik", tithi: 14 },
  { id: "bala", nameEn: "Balachaturdashi", nameNe: "बालाचतुर्दशी", major: true, month: "Margashirsha", tithi: 28 },
  { id: "vivaha", nameEn: "Vivaha Panchami", nameNe: "विवाह पञ्चमी", major: true, month: "Margashirsha", tithi: 4 },
  { id: "gita", nameEn: "Gita Jayanti", nameNe: "गीता जयन्ती", month: "Margashirsha", tithi: 10 },
  { id: "datta", nameEn: "Dattatreya Jayanti", nameNe: "दत्तात्रेय जयन्ती", month: "Margashirsha", tithi: 14 },
  { id: "paushe", nameEn: "Paushe Aunsi", nameNe: "पौषे औंसी", month: "Pausha", tithi: 29 },
  { id: "swasthani-start", nameEn: "Swasthani Vrata begins", nameNe: "स्वस्थानी व्रतारम्भ", month: "Pausha", tithi: 14 },
  { id: "basanta", nameEn: "Basanta Panchami / Saraswati Puja", nameNe: "वसन्त पञ्चमी", major: true, month: "Magha", tithi: 4 },
  { id: "sonam", nameEn: "Sonam Lhosar", nameNe: "सोनाम ल्होसार", major: true, month: "Magha", tithi: 0, observance: "udaya" },
  { id: "swasthani-end", nameEn: "Swasthani Vrata ends", nameNe: "स्वस्थानी व्रतसमाप्ति", month: "Magha", tithi: 14 },
  { id: "shivaratri", nameEn: "Maha Shivaratri", nameNe: "महाशिवरात्रि", major: true, month: "Phalguna", tithi: 28, observance: "nishita" },
  { id: "holi", nameEn: "Holi / Fagu Purnima", nameNe: "होली / फागु पूर्णिमा", major: true, month: "Phalguna", tithi: 14 },
];

type DaySnap = {
  day: string;
  tithi: number;
  nakshatra: number;
  month: string;
  adhika: boolean;
  place: Place;
};

const snapCache = new Map<string, DaySnap>();
const yearCache = new Map<string, FestivalOccurrence[]>();

function remember<T>(cache: Map<string, T>, key: string, value: T) {
  if (cache.size > 4000) cache.clear();
  cache.set(key, value);
  return value;
}

function tithiAt(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function nakshatraAt(date: Date) {
  return nakshatraIndex(sunMoonSidereal(date).moon);
}

function snap(place: Place, day: string): DaySnap {
  const key = `${place.id}:${place.timeZone}:${day}`;
  const cached = snapCache.get(key);
  if (cached) return cached;
  const sunrise = sunriseAt(place, day);
  const { moon } = sunMoonSidereal(sunrise);
  const row: DaySnap = {
    day,
    tithi: tithiAt(sunrise),
    nakshatra: nakshatraIndex(moon),
    month: "",
    adhika: false,
    place,
  };
  return remember(snapCache, key, row);
}

function monthOf(day: DaySnap) {
  if (!day.month) {
    day.month = purnimantaMonthAt(day.place, day.day).lunarEn;
    day.adhika = isAdhikaMasa(day.place, day.day);
  }
  return day.month;
}

function fillMonths(days: DaySnap[]) {
  let previous = -1;
  let month = "";
  let adhika = false;
  for (const day of days) {
    const enteredKrishna = previous >= 0 && previous < 15 && day.tithi >= 15;
    const boundary = previous < 0 || day.tithi < previous || day.tithi === 0 || day.tithi === 15 || enteredKrishna;
    if (boundary) {
      month = purnimantaMonthAt(day.place, day.day).lunarEn;
      adhika = isAdhikaMasa(day.place, day.day);
    }
    day.month = month;
    day.adhika = adhika;
    previous = day.tithi;
  }
}

function eachDay(start: string, end: string) {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

function inRange(day: string, start: string, end: string) {
  return day >= start && day <= end;
}

function lunarLabel(rule: LunarRule, lang: "en" | "ne" | "hi") {
  const monthIndex = LUNAR_EN.indexOf(rule.month);
  const tithi = lang === "en" ? TITHI_EN[rule.tithi] : TITHI_NE[rule.tithi];
  const month = lang === "en" ? rule.month : LUNAR_NE[monthIndex];
  return `${month} ${tithi}`;
}

function tithiSkipped(from: number, to: number, target: number) {
  if (from === target || to === target || from === to) return false;
  let cursor = from;
  for (let step = 0; step < 30; step += 1) {
    cursor = (cursor + 1) % 30;
    if (cursor === to) return false;
    if (cursor === target) return true;
  }
  return false;
}

function skippedMonth(place: Place, day: DaySnap, rule: LunarRule) {
  const next = snap(place, addDays(day.day, 1));
  if (!tithiSkipped(day.tithi, next.tithi, rule.tithi)) return false;
  const month = rule.tithi === 15 ? monthOf(next) : monthOf(day);
  return month === rule.month && !day.adhika;
}

function udayaDays(place: Place, days: DaySnap[], rule: LunarRule, start: string, end: string) {
  const found: string[] = [];
  for (const day of days) {
    if (day.day < start || day.day > end || day.adhika) continue;
    if (day.tithi === rule.tithi && monthOf(day) === rule.month) found.push(day.day);
    else if (skippedMonth(place, day, rule)) found.push(day.day);
  }
  return onePerOccurrence(found);
}

function nightMidpoint(place: Place, day: string) {
  const sunset = sunsetAt(place, day);
  const nextSunrise = sunriseAt(place, addDays(day, 1));
  return new Date((sunset.getTime() + nextSunrise.getTime()) / 2);
}

function onePerOccurrence(days: string[]) {
  const kept: string[] = [];
  for (const day of days) {
    if (kept.length && addDays(kept[kept.length - 1], 1) === day) continue;
    kept.push(day);
  }
  return kept;
}

function nishitaDays(place: Place, days: DaySnap[], rule: LunarRule, needRohini: boolean, start: string, end: string) {
  return onePerOccurrence(days.filter((day) => {
    if (day.day < start || day.day > end || day.adhika || monthOf(day) !== rule.month) return false;
    const midnight = nightMidpoint(place, day.day);
    if (tithiAt(midnight) !== rule.tithi) return false;
    if (!needRohini) return true;
    return NAKSHATRAS[nakshatraAt(midnight)].en === "Rohini";
  }).map((day) => day.day));
}

function pradoshDays(place: Place, days: DaySnap[], rule: LunarRule, start: string, end: string) {
  return onePerOccurrence(days.filter((day) => {
    if (day.day < start || day.day > end || day.adhika || monthOf(day) !== rule.month) return false;
    const pradosh = new Date(sunsetAt(place, day.day).getTime() + 60 * 60 * 1000);
    return tithiAt(pradosh) === rule.tithi;
  }).map((day) => day.day));
}

function sankrantiDay(place: Place, start: string, end: string, rashi: number) {
  const scanStart = addDays(start, -40);
  const scanEnd = addDays(end, 2);
  let previous = Math.floor(sunMoonSidereal(sunriseAt(place, scanStart)).sun / 30);
  for (const day of eachDay(addDays(scanStart, 1), scanEnd)) {
    const rise = sunriseAt(place, day);
    const current = Math.floor(sunMoonSidereal(rise).sun / 30);
    if (current !== previous && current === rashi) {
      let lo = sunriseAt(place, addDays(day, -1)).getTime();
      let hi = rise.getTime();
      for (let i = 0; i < 28; i += 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (Math.floor(sunMoonSidereal(new Date(mid)).sun / 30) === rashi) hi = mid;
        else lo = mid;
      }
      const local = localDate(new Date(hi), place.timeZone);
      if (local >= start && local <= end) return local;
    }
    previous = current;
  }
  return null;
}

function push(
  rows: FestivalOccurrence[],
  start: string,
  end: string,
  item: Omit<FestivalOccurrence, "monthKey" | "day"> & { day: string | null | undefined },
) {
  if (!item.day || !inRange(item.day, start, end)) return;
  rows.push({ ...item, day: item.day, monthKey: item.day.slice(0, 7) });
}

function clampTableDay(day: string) {
  if (day < AD_TABLE_START) return AD_TABLE_START;
  if (day > AD_TABLE_END) return AD_TABLE_END;
  return day;
}

export function festivalYearBounds(lang: "en" | "ne" | "hi", params: { bsYear?: string; adYear?: string }, today: string) {
  if (lang === "ne" || lang === "hi") {
    const fallback = adToBs(clampTableDay(today)).year;
    const requested = Number(params.bsYear);
    const fromAd = Number(params.adYear);
    const minAd = Number(AD_TABLE_START.slice(0, 4));
    const maxAd = Number(AD_TABLE_END.slice(0, 4));
    const converted = Number.isInteger(fromAd) && fromAd >= minAd && fromAd <= maxAd ? adToBs(clampTableDay(`${fromAd}-07-01`)).year : fallback;
    const year = Number.isInteger(requested) && requested >= BS_START_YEAR && requested <= BS_END_YEAR ? requested : converted;
    return { year, start: bsToAd(year, 1, 1), end: bsToAd(year, 12, bsMonthLength(year, 12)), label: String(year) };
  }
  const fallback = Number(today.slice(0, 4));
  const bsYear = Number(params.bsYear);
  const fromBs = Number.isInteger(bsYear) && bsYear >= BS_START_YEAR && bsYear <= BS_END_YEAR ? Number(bsToAd(bsYear, 1, 1).slice(0, 4)) : NaN;
  const requested = Number(params.adYear) || fromBs;
  const min = Number(AD_TABLE_START.slice(0, 4));
  const max = Number(AD_TABLE_END.slice(0, 4));
  const year = Number.isInteger(requested) && requested >= min && requested <= max ? requested : fallback;
  const start = `${year}-01-01` < AD_TABLE_START ? AD_TABLE_START : `${year}-01-01`;
  const end = `${year}-12-31` > AD_TABLE_END ? AD_TABLE_END : `${year}-12-31`;
  return { year, start, end, label: String(year) };
}

export function festivalsForYear(place: Place, start: string, end: string) {
  const key = `${place.id}:${place.latitude}:${place.longitude}:${place.timeZone}:${start}:${end}`;
  const cached = yearCache.get(key);
  if (cached) return cached;
  const scanStart = addDays(start, -3);
  const scanEnd = addDays(end, 3);
  const days = eachDay(scanStart, scanEnd).map((day) => snap(place, day));
  fillMonths(days);
  const rows: FestivalOccurrence[] = [];

  for (const rule of LUNAR) {
    const observance = rule.observance ?? "udaya";
    let matches: string[] = [];
    let ruleKind: FestivalRule = "udaya";
    let ruleEn = `Udaya tithi · ${lunarLabel(rule, "en")}`;
    let ruleNe = `उदय तिथि · ${lunarLabel(rule, "ne")}`;
    if (observance === "nishita" || observance === "janmashtami-smarta") {
      matches = nishitaDays(place, days, rule, false, start, end);
      const nishitaMatch = matches.length > 0;
      if (!nishitaMatch) matches = udayaDays(place, days, rule, start, end);
      ruleKind = nishitaMatch ? "nishita" : "udaya";
      ruleEn = nishitaMatch ? `Nishita / midnight · ${lunarLabel(rule, "en")}` : `Udaya tithi · ${lunarLabel(rule, "en")}`;
      ruleNe = nishitaMatch ? `निशीथ / मध्यरात · ${lunarLabel(rule, "ne")}` : `उदय तिथि · ${lunarLabel(rule, "ne")}`;
    } else if (observance === "janmashtami-vaishnava") {
      const rohini = nishitaDays(place, days, rule, true, start, end);
      const midnight = rohini.length ? rohini : nishitaDays(place, days, rule, false, start, end);
      matches = midnight.length ? midnight : udayaDays(place, days, rule, start, end);
      ruleKind = midnight.length ? "nishita" : "udaya";
      ruleEn = rohini.length
        ? `Nishita · Ashtami with Rohini · ${lunarLabel(rule, "en")}`
        : midnight.length
          ? `Nishita · Ashtami; Rohini not at midnight · ${lunarLabel(rule, "en")}`
          : `Udaya tithi · ${lunarLabel(rule, "en")}`;
      ruleNe = rohini.length
        ? `निशीथ · रोहिणीयुक्त अष्टमी · ${lunarLabel(rule, "ne")}`
        : midnight.length
          ? `निशीथ · अष्टमी; मध्यरातमा रोहिणी छैन · ${lunarLabel(rule, "ne")}`
          : `उदय तिथि · ${lunarLabel(rule, "ne")}`;
    } else if (observance === "pradosh") {
      matches = pradoshDays(place, days, rule, start, end);
      ruleKind = matches.length ? "pradosh" : "udaya";
      if (!matches.length) matches = udayaDays(place, days, rule, start, end);
      ruleEn = matches.length && ruleKind === "pradosh"
        ? `Pradosh / evening · ${lunarLabel(rule, "en")}`
        : `Udaya tithi · ${lunarLabel(rule, "en")}`;
      ruleNe = matches.length && ruleKind === "pradosh"
        ? `प्रदोष / साँझ · ${lunarLabel(rule, "ne")}`
        : `उदय तिथि · ${lunarLabel(rule, "ne")}`;
    } else {
      matches = udayaDays(place, days, rule, start, end);
    }
    if (rule.id === "sonam") {
      ruleKind = "lhosar";
      ruleEn = `Tamang new year · Udaya tithi · ${lunarLabel(rule, "en")}`;
      ruleNe = `तामाङ ल्होसार · उदय तिथि · ${lunarLabel(rule, "ne")}`;
    }
    for (const day of matches) {
      push(rows, start, end, {
        id: rule.id,
        nameEn: rule.nameEn,
        nameNe: rule.nameNe,
        major: Boolean(rule.major),
        day,
        rule: ruleKind,
        ruleEn,
        ruleNe,
        tithi: rule.tithi,
      });
    }
  }

  const sankrantis: { id: string; nameEn: string; nameNe: string; rashi: number; major: boolean; ruleEn: string; ruleNe: string }[] = [
    { id: "baisakh", nameEn: "Baisakh Sankranti / Nepali New Year", nameNe: "वैशाख संक्रान्ति (नयाँ वर्ष)", rashi: 0, major: true, ruleEn: "Local Mesha Sankranti", ruleNe: "स्थानीय मेष संक्रान्ति" },
    { id: "vishwakarma", nameEn: "Vishwakarma Puja", nameNe: "विश्वकर्मा पूजा", rashi: 5, major: false, ruleEn: "Local Kanya Sankranti", ruleNe: "स्थानीय कन्या संक्रान्ति" },
    { id: "maghe", nameEn: "Maghe Sankranti", nameNe: "माघे संक्रान्ति", rashi: 9, major: true, ruleEn: "Local Makar Sankranti", ruleNe: "स्थानीय मकर संक्रान्ति" },
  ];
  for (const item of sankrantis) {
    push(rows, start, end, {
      id: item.id,
      nameEn: item.nameEn,
      nameNe: item.nameNe,
      major: item.major,
      day: sankrantiDay(place, start, end, item.rashi),
      rule: "sankranti",
      ruleEn: item.ruleEn,
      ruleNe: item.ruleNe,
    });
  }

  for (const day of eachDay(start, end)) {
    let bs;
    try {
      bs = adToBs(day);
    } catch {
      continue;
    }
    if (bs.month === 9 && bs.day === 15) {
      push(rows, start, end, {
        id: "tamu",
        nameEn: "Tamu Lhosar",
        nameNe: "तमु ल्होसार",
        major: true,
        day,
        rule: "lhosar",
        ruleEn: "Gurung new year",
        ruleNe: "तमु ल्होसार · पुस १५",
      });
    }
    if (bs.month === 3 && bs.day === 29) {
      push(rows, start, end, {
        id: "bhanu",
        nameEn: "Bhanu Jayanti",
        nameNe: "आदिकवि भानुजयन्ती",
        major: false,
        day,
        rule: "solar",
        ruleEn: "Bhanu Jayanti",
        ruleNe: "भानु जयन्ती · असार २९",
      });
    }
  }

  const gyalpo = udayaDays(place, days, { id: "gyalpo", nameEn: "", nameNe: "", month: "Phalguna", tithi: 0 }, start, end)[0];
  push(rows, start, end, {
    id: "gyalpo",
    nameEn: "Gyalpo Lhosar",
    nameNe: "ग्याल्पो ल्होसार",
    major: true,
    day: gyalpo,
    rule: "lhosar",
    ruleEn: "Sherpa / Tibetan new year · Udaya tithi · Phalguna Pratipada",
    ruleNe: "शेर्पा / भोट ल्होसार · उदय तिथि · फाल्गुन शुक्ल प्रतिपदा",
    tithi: 0,
  });

  rows.sort((a, b) => a.day.localeCompare(b.day) || a.nameEn.localeCompare(b.nameEn));
  return remember(yearCache, key, rows);
}

export function festivalDateLabel(day: string, lang: "en" | "ne" | "hi") {
  const weekday = weekdayIndex(day);
  if (lang === "en") return `${WEEKDAYS_EN[weekday]}, ${formatGregorian(day)}`;
  const bs = adToBs(day);
  const neNum = (value: string | number) => String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
  if (lang === "hi") return `${neNum(bs.year)} ${BS_MONTHS_HI[bs.month - 1]} ${neNum(bs.day)}, ${WEEKDAYS_HI[weekday]} · ${neNum(formatGregorian(day))}`;
  return `${neNum(bs.year)} ${BS_MONTHS_NE[bs.month - 1]} ${neNum(bs.day)} गते, ${WEEKDAYS_NE[weekday]} · ${neNum(formatGregorian(day))}`;
}

export function festivalMonthLabel(day: string, lang: "en" | "ne" | "hi") {
  if (lang === "en") return `${MONTHS_EN[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
  const bs = adToBs(day);
  const neNum = (value: number) => String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
  return `${lang === "hi" ? BS_MONTHS_HI[bs.month - 1] : BS_MONTHS_NE[bs.month - 1]} ${neNum(bs.year)}`;
}

export function majorFestivals(rows: FestivalOccurrence[]) {
  return rows.filter((row) => row.major);
}

export function featuredFestivals<T extends FestivalOccurrence>(rows: T[]) {
  return rows.filter((row) => row.major).sort((a, b) => a.day.localeCompare(b.day) || a.nameEn.localeCompare(b.nameEn));
}

const PATRO_FESTIVALS: Record<string, [string, string]> = {
  "ram-navami": ["Ram Navami", "राम नवमी"],
  akshaya: ["Akshaya Tritiya", "अक्षय तृतीया"],
  buddha: ["Buddha Jayanti", "बुद्ध जयन्ती"],
  "mata-tirtha": ["Mata Tirtha Aunsi", "मातातीर्थ औंसी"],
  "guru-purnima": ["Guru Purnima", "गुरु पूर्णिमा"],
  "nag-panchami": ["Nag Panchami", "नाग पञ्चमी"],
  janai: ["Janai Purnima", "जनै पूर्णिमा"],
  "janmashtami-smarta": ["Krishna Janmashtami", "कृष्ण जन्माष्टमी"],
  teej: ["Haritalika Teej", "हरितालिका तीज"],
  rishi: ["Rishi Panchami", "ऋषि पञ्चमी"],
  kushe: ["Kushe Aunsi", "कुशे औंसी"],
  ghatasthapana: ["Ghatasthapana", "घटस्थापना"],
  fulpati: ["Fulpati", "फूलपाती"],
  "maha-ashtami": ["Maha Ashtami", "महाअष्टमी"],
  "maha-navami": ["Maha Navami", "महानवमी"],
  dashami: ["Vijaya Dashami", "विजया दशमी"],
  kojagrat: ["Kojagrat Purnima", "कोजाग्रत पूर्णिमा"],
  kag: ["Kaag Tihar", "काग तिहार"],
  kukur: ["Kukur Tihar", "कुकुर तिहार"],
  laxmi: ["Laxmi Puja", "लक्ष्मी पूजा"],
  govardhan: ["Govardhan Puja", "गोवर्धन पूजा"],
  bhai: ["Bhai Tika", "भाइटीका"],
  chhath: ["Chhath", "छठ"],
  vivaha: ["Vivaha Panchami", "विवाह पञ्चमी"],
  basanta: ["Basanta Panchami", "वसन्त पञ्चमी"],
  shivaratri: ["Maha Shivaratri", "महाशिवरात्रि"],
  holi: ["Holi", "होली"],
};

export function observancesOnDay(place: Place, day: string) {
  const year = day.slice(0, 4);
  return festivalsForYear(place, `${year}-01-01`, `${year}-12-31`)
    .filter((row) => row.day === day && PATRO_FESTIVALS[row.id])
    .map((row) => PATRO_FESTIVALS[row.id]);
}

export function patroFestivalNames() {
  return Object.values(PATRO_FESTIVALS);
}
