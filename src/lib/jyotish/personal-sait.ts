import { cityBirthPlace } from "../birth-place";
import { localToUtc } from "../localtime";
import { isKnownPlace, placeById, type Place } from "../places";
import { isDate, isTime } from "../validate";
import { nakshatraIndex, rashiIndex } from "./constants";
import { grahaPositions, lagnaSidereal, sunMoonSidereal } from "./ephemeris";
import { adToBs } from "./sambat";

export type BirthInput = {
  date: string;
  time: string;
  placeId: string;
  latitude: number;
  longitude: number;
  timeZone: string;
};

export type BirthChart = {
  lagna: number;
  moonRashi: number;
  moonNak: number;
  tithi: number;
  bsMonth: number;
};

export type PersonalInput = {
  pasni?: BirthInput & { sex: "boy" | "girl" };
  chuda?: BirthInput & { pregnant: boolean; pregnancyMonth: number; eldest: boolean };
  griha?: { door: "east" | "south" | "west" | "north" | ""; house: "new" | "old" | ""; owner?: BirthInput };
  bratabandha?: BirthInput;
  bibaha?: { bride?: BirthInput; groom?: BirthInput; brideFirst: boolean; groomFirst: boolean };
};

const BAD_TARA = new Set([3, 5, 7]); // Vipat, Pratyari, Vadha. Names: Jyotih Sara p. 37 v131.

function houseFrom(from: number, rashi: number) {
  return ((rashi - from + 12) % 12) + 1;
}

export function birthChart(input: BirthInput): BirthChart | null {
  if (!isDate(input.date) || !isTime(input.time) || !input.timeZone) return null;
  try {
    const instant = localToUtc(input.date, input.time, input.timeZone);
    const moon = sunMoonSidereal(instant);
    const lagna = Math.floor(lagnaSidereal(instant, input.latitude, input.longitude) / 30);
    const tithiIndex = Math.floor(((moon.moon - moon.sun + 360) % 360) / 12);
    const tithi = tithiIndex === 14 ? 15 : tithiIndex === 29 ? 30 : (tithiIndex % 15) + 1;
    return {
      lagna,
      moonRashi: rashiIndex(moon.moon),
      moonNak: nakshatraIndex(moon.moon),
      tithi,
      bsMonth: adToBs(input.date).month,
    };
  } catch {
    return null;
  }
}

function monthsBetween(birth: string, day: string) {
  const start = new Date(`${birth}T00:00:00Z`);
  const end = new Date(`${day}T00:00:00Z`);
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth());
  if (end.getUTCDate() < start.getUTCDate()) months -= 1;
  return months;
}

function yearsBetween(birth: string, day: string) {
  return Math.floor(monthsBetween(birth, day) / 12);
}

function taraBad(janmaNak: number, dayNak: number) {
  const count = ((dayNak - janmaNak + 27) % 27) + 1;
  const tara = count % 9 === 0 ? 9 : count % 9;
  return BAD_TARA.has(tara);
}

function chandraHouse(janmaRashi: number, time: Date) {
  return houseFrom(janmaRashi, rashiIndex(sunMoonSidereal(time).moon));
}

/** Jyotih Sara p. 36-37 v125-127: Chandra in 4, 8, or 12 is adverse. */
function chandraBad(janmaRashi: number, time: Date, allowTwelfth: boolean, forbidJanma: boolean) {
  const house = chandraHouse(janmaRashi, time);
  if (forbidJanma && house === 1) return true;
  if (house === 4 || house === 8) return true;
  if (house === 12 && !allowTwelfth) return true;
  return false;
}

function guruState(time: Date) {
  const guru = grahaPositions(time, false).find((item) => item.id === "guru");
  if (!guru) return { rashi: 0, strong: false, weak: true };
  const own = guru.rashi === 8 || guru.rashi === 11;
  const exalted = guru.rashi === 3;
  const debilitated = guru.rashi === 9;
  const enemy = [1, 2, 5, 6].includes(guru.rashi);
  const nav = Math.floor((guru.sidereal % 30) / (30 / 9));
  const navStart = guru.rashi % 4 === 0 ? 0 : guru.rashi % 4 === 1 ? 9 : guru.rashi % 4 === 2 ? 6 : 3;
  const vargottama = (navStart + nav) % 12 === guru.rashi;
  return { rashi: guru.rashi, strong: own || exalted || vargottama, weak: debilitated || enemy };
}

/** Jyotih Sara p. 131-133 v264-268. Returns bad, puja, or good. */
export function guruBala(janmaRashi: number, time: Date) {
  const guru = guruState(time);
  const house = houseFrom(janmaRashi, guru.rashi);
  if (guru.weak) return "bad";
  if ([4, 8, 12].includes(house)) return guru.strong ? "good" : "bad";
  if ([1, 3, 6, 10].includes(house)) return "puja";
  return "good";
}

/** Jyotih Sara p. 132 v265-267. */
export function suryaBala(janmaRashi: number, time: Date) {
  const sun = rashiIndex(sunMoonSidereal(time).sun);
  const house = houseFrom(janmaRashi, sun);
  if ([4, 8, 12].includes(house)) return "bad";
  if ([1, 2, 5, 7, 9].includes(house)) return "puja";
  return "good";
}

export function personalPasniFail(chart: BirthChart, birthDate: string, sex: "boy" | "girl", day: string, time: Date, lagna: number, nak: number) {
  // Jyotih Sara p. 117 v211: boy in even months from the 6th; girl in odd months from the 5th.
  const months = monthsBetween(birthDate, day);
  if (months < 0) return "Before birth";
  if (sex === "boy" && (months < 6 || months % 2 === 1)) return "Pasni month";
  if (sex === "girl" && (months < 5 || months % 2 === 0)) return "Pasni month";
  const eighthLagna = (chart.lagna + 7) % 12;
  if (lagna === chart.lagna || lagna === eighthLagna) return "Janma lagna";
  if (nak === chart.moonNak) return "Janma nakshatra";
  // p. 35 v121: 12th Chandra is good for Annaprashan. p. 37: avoid bad tara.
  if (chandraBad(chart.moonRashi, time, true, false)) return "Chandra bala";
  if (taraBad(chart.moonNak, nak)) return "Tara bala";
  return null;
}

export function personalChudaFail(input: NonNullable<PersonalInput["chuda"]>, chart: BirthChart, day: string, time: Date, lagna: number, nak: number) {
  const years = yearsBetween(input.date, day);
  if (years < 0 || day < input.date) return "Before birth";
  // p. 118 v215: odd years. Completed age 0, 2, 4... is the 1st, 3rd, 5th year.
  if (years % 2 === 1) return "Even year";
  // p. 119 v216: mother past 5 months pregnant, unless the child is over 5.
  if (input.pregnant && input.pregnancyMonth > 5 && years < 5) return "Mother pregnant";
  const bsMonth = adToBs(day).month;
  // p. 119 v218: eldest son not in Jestha. Some teachers also leave Margashirsha for the first child.
  if (input.eldest && (bsMonth === 2 || bsMonth === 8)) return "Eldest son month";
  const eighth = (chart.moonRashi + 7) % 12;
  if (lagna === chart.lagna || lagna === eighth) return "Janma lagna";
  // p. 35 v122: janma Chandra is forbidden for kshaura.
  if (chandraBad(chart.moonRashi, time, false, true)) return "Chandra bala";
  if (taraBad(chart.moonNak, nak)) return "Tara bala";
  return null;
}

export function personalGrihaFail(door: string, chart: BirthChart | null, time: Date, lagna: number, nak: number, tithi: number) {
  // New-house and old-house month, nakshatra, and Shukra rules are applied in monthSait.
  if (door) {
    const sunHouse = houseFrom(lagna, rashiIndex(sunMoonSidereal(time).sun));
    // p. 196 v435: Vamarka by door.
    const vamarka: Record<string, number[]> = {
      east: [8, 9, 10, 11, 12],
      south: [5, 6, 7, 8, 9],
      west: [2, 3, 4, 5, 6],
      north: [11, 12, 1, 2, 3],
    };
    if (!vamarka[door]?.includes(sunHouse)) return "Vamarka";
    const group = tithi === 15 || tithi === 30 ? 5 : ((tithi - 1) % 5) + 1;
    const doorTithi: Record<string, number> = { east: 5, south: 1, west: 2, north: 3 };
    if (doorTithi[door] !== group) return "Door tithi";
  }
  if (chart) {
    // p. 35 v122: janma Chandra is forbidden for प्रवेश.
    if (chandraBad(chart.moonRashi, time, false, true)) return "Chandra bala";
    if (taraBad(chart.moonNak, nak)) return "Tara bala";
  }
  return null;
}

export function personalBratabandhaFail(chart: BirthChart, time: Date, nak: number) {
  // p. 131-132 v263-267: Guru, Surya, Chandra, and Tara bala for the boy.
  if (guruBala(chart.moonRashi, time) === "bad") return "Guru bala";
  if (suryaBala(chart.moonRashi, time) === "bad") return "Surya bala";
  if (chandraBad(chart.moonRashi, time, true, false)) return "Chandra bala";
  if (taraBad(chart.moonNak, nak)) return "Tara bala";
  return null;
}

export function personalBibahaFail(bride: BirthChart | null, groom: BirthChart | null, brideFirst: boolean, groomFirst: boolean, day: string, time: Date, nak: number, tithi: number) {
  // p. 132: Guru for the bride, Surya for the groom. p. 35-37 Chandra and Tara.
  if (bride && guruBala(bride.moonRashi, time) === "bad") return "Bride Guru bala";
  if (groom && suryaBala(groom.moonRashi, time) === "bad") return "Groom Surya bala";
  for (const chart of [bride, groom]) {
    if (!chart) continue;
    if (chandraBad(chart.moonRashi, time, true, true)) return "Chandra bala";
    if (taraBad(chart.moonNak, nak)) return "Tara bala";
  }
  // p. 135 v275: first-born child avoids janma masa, janma nakshatra, and janma tithi.
  const bsMonth = adToBs(day).month;
  for (const [chart, first] of [[bride, brideFirst], [groom, groomFirst]] as const) {
    if (!chart || !first) continue;
    if (bsMonth === chart.bsMonth || nak === chart.moonNak || tithi === chart.tithi) return "Janma masa";
  }
  return null;
}

export function birthDetailsSubmitted(params: Record<string, string | undefined>, prefix: string) {
  return Boolean(
    (params[`${prefix}Date`] ?? "").trim() ||
    (params[`${prefix}Time`] ?? "").trim() ||
    (params[`${prefix}Place`] ?? "").trim() ||
    (params[`${prefix}Lat`] ?? "").trim() ||
    (params[`${prefix}Lon`] ?? "").trim() ||
    (params[`${prefix}Tz`] ?? "").trim() ||
    (params[`${prefix}PlaceQuery`] ?? "").trim(),
  );
}

export function readBirth(params: Record<string, string | undefined>, prefix: string): BirthInput | null {
  const date = params[`${prefix}Date`] ?? "";
  const time = params[`${prefix}Time`] ?? "";
  if (!date || !time) return null;
  const placeId = params[`${prefix}Place`] ?? "";
  const latText = (params[`${prefix}Lat`] ?? "").trim();
  const lonText = (params[`${prefix}Lon`] ?? "").trim();
  const lat = Number(latText);
  const lon = Number(lonText);
  const tz = (params[`${prefix}Tz`] ?? "").trim();
  if (latText || lonText) {
    if (!(latText && lonText && Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180 && tz)) return null;
    return { date, time, placeId: placeId || "custom", latitude: lat, longitude: lon, timeZone: tz };
  }
  const city = cityBirthPlace(placeId);
  if (city) return { date, time, placeId, latitude: city.latitude, longitude: city.longitude, timeZone: city.timeZone };
  if (!isKnownPlace(placeId)) return null;
  const place = placeById(placeId);
  return { date, time, placeId, latitude: place.latitude, longitude: place.longitude, timeZone: place.timeZone };
}

export function windowInstant(day: string, clock: string, timeZone: string) {
  return localToUtc(day, clock, timeZone);
}

export function placeFromBirth(input: BirthInput): Place {
  return {
    id: input.placeId,
    country: "",
    countryNe: "",
    city: input.placeId,
    cityNe: input.placeId,
    latitude: input.latitude,
    longitude: input.longitude,
    elevationMeters: 0,
    timeZone: input.timeZone,
  };
}
