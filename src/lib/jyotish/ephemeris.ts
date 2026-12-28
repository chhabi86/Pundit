import * as Astronomy from "astronomy-engine";
import { localDate, localToUtc } from "../localtime";
import type { Place } from "../places";
import { DEFAULT_PLACE_ID, placeById } from "../places";
import { norm360 } from "./constants";

export type GrahaId =
  | "surya"
  | "chandra"
  | "mangal"
  | "budha"
  | "guru"
  | "shukra"
  | "shani"
  | "rahu"
  | "ketu";

export type GrahaPosition = {
  id: GrahaId;
  tropical: number;
  sidereal: number;
  rashi: number;
  degree: number;
  retrograde: boolean;
};

const BODIES: { id: GrahaId; body?: Astronomy.Body }[] = [
  { id: "surya", body: Astronomy.Body.Sun },
  { id: "chandra", body: Astronomy.Body.Moon },
  { id: "mangal", body: Astronomy.Body.Mars },
  { id: "budha", body: Astronomy.Body.Mercury },
  { id: "guru", body: Astronomy.Body.Jupiter },
  { id: "shukra", body: Astronomy.Body.Venus },
  { id: "shani", body: Astronomy.Body.Saturn },
];

/**
 * Mean Lahiri / Chitrapaksha ayanamsa.
 * Anchored to the Swiss Ephemeris mean value at J2000.0, 23.857092°,
 * then advanced with the IAU 2006 precession polynomial and nutation in longitude.
 * This is a documented approximation of SE_SIDM_LAHIRI, not a Swiss Ephemeris binary.
 */
export function lahiriAyanamsa(date: Date): number {
  const time = Astronomy.MakeTime(date);
  const centuries = time.tt / 36525;
  const precessionArcsec =
    5028.796195 * centuries + 1.1054348 * centuries * centuries + 0.00007964 * centuries ** 3;
  const nutationArcsec = Astronomy.e_tilt(time).dpsi;
  return 23.857092 + (precessionArcsec + nutationArcsec) / 3600;
}

function tropicalLongitude(id: GrahaId, date: Date): number {
  if (id === "surya") return norm360(Astronomy.SunPosition(date).elon);
  if (id === "chandra") return norm360(Astronomy.EclipticGeoMoon(date).lon);
  const body = BODIES.find((item) => item.id === id)?.body;
  if (!body) throw new Error(`No body for ${id}`);
  return norm360(Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon);
}

/** Mean lunar node, tropical, Meeus polynomial. Rahu is taken as the mean node. */
export function meanRahuTropical(date: Date): number {
  const time = Astronomy.MakeTime(date);
  const t = time.tt / 36525;
  const omega =
    125.0445479 -
    1934.1362891 * t +
    0.0020754 * t * t +
    (t * t * t) / 467441 -
    (t * t * t * t) / 60616000;
  return norm360(omega);
}

function isRetrograde(id: GrahaId, date: Date): boolean {
  if (id === "surya" || id === "chandra") return false;
  if (id === "rahu" || id === "ketu") return true;
  const later = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  const a = tropicalLongitude(id, date);
  const b = tropicalLongitude(id, later);
  let delta = b - a;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return delta < 0;
}

export function sunSidereal(date: Date) {
  return norm360(Astronomy.SunPosition(date).elon - lahiriAyanamsa(date));
}

const sunMoonCache = new Map<number, { sun: number; moon: number }>();

export function sunMoonSidereal(date: Date) {
  const key = date.getTime();
  const cached = sunMoonCache.get(key);
  if (cached) return cached;
  const ayanamsa = lahiriAyanamsa(date);
  const value = {
    sun: norm360(Astronomy.SunPosition(date).elon - ayanamsa),
    moon: norm360(Astronomy.EclipticGeoMoon(date).lon - ayanamsa),
  };
  if (sunMoonCache.size > 20000) sunMoonCache.clear();
  sunMoonCache.set(key, value);
  return value;
}

export function grahaPositions(date: Date, motion = true): GrahaPosition[] {
  const ayanamsa = lahiriAyanamsa(date);
  const rows: GrahaPosition[] = BODIES.map(({ id }) => {
    const tropical = tropicalLongitude(id, date);
    const sidereal = norm360(tropical - ayanamsa);
    return {
      id,
      tropical,
      sidereal,
      rashi: Math.floor(sidereal / 30),
      degree: sidereal % 30,
      retrograde: motion || id === "shukra" ? isRetrograde(id, date) : false,
    };
  });
  const rahuTrop = meanRahuTropical(date);
  const rahuSid = norm360(rahuTrop - ayanamsa);
  const ketuSid = norm360(rahuSid + 180);
  rows.push({
    id: "rahu",
    tropical: rahuTrop,
    sidereal: rahuSid,
    rashi: Math.floor(rahuSid / 30),
    degree: rahuSid % 30,
    retrograde: true,
  });
  rows.push({
    id: "ketu",
    tropical: norm360(rahuTrop + 180),
    sidereal: ketuSid,
    rashi: Math.floor(ketuSid / 30),
    degree: ketuSid % 30,
    retrograde: true,
  });
  return rows;
}

function observerFor(place: Place): Astronomy.Observer {
  return new Astronomy.Observer(place.latitude, place.longitude, place.elevationMeters);
}

function riseOrSet(place: Place, day: string, body: Astronomy.Body, direction: 1 | -1): Date | null {
  const start = localToUtc(day, "00:00", place.timeZone);
  const found = Astronomy.SearchRiseSet(body, observerFor(place), direction, start, 1);
  return found?.date ?? null;
}

const riseSetCache = new Map<string, Date>();

function cachedRiseSet(place: Place, day: string, direction: 1 | -1) {
  const key = `${place.id}:${place.latitude}:${place.longitude}:${place.timeZone}:${day}:${direction}`;
  const cached = riseSetCache.get(key);
  if (cached) return cached;
  const found = riseOrSet(place, day, Astronomy.Body.Sun, direction);
  if (!found) return null;
  if (riseSetCache.size > 8000) riseSetCache.clear();
  riseSetCache.set(key, found);
  return found;
}

export function sunriseAt(place: Place, day: string): Date {
  const rise = cachedRiseSet(place, day, 1);
  if (!rise) throw new Error(`Sunrise not found for ${day} at ${place.id}`);
  return rise;
}

export function sunsetAt(place: Place, day: string): Date {
  const set = cachedRiseSet(place, day, -1);
  if (!set) throw new Error(`Sunset not found for ${day} at ${place.id}`);
  return set;
}

export function moonriseAt(place: Place, day: string): Date | null {
  return riseOrSet(place, day, Astronomy.Body.Moon, 1);
}

export function moonsetAt(place: Place, day: string): Date | null {
  return riseOrSet(place, day, Astronomy.Body.Moon, -1);
}

/** Kept for the earlier Kathmandu checks. New calculations use sunriseAt. */
export function kathmanduSunrise(day: string): Date {
  return sunriseAt(
    {
      id: "kathmandu",
      country: "Nepal",
      countryNe: "नेपाल",
      city: "Kathmandu",
      cityNe: "काठमाडौं",
      latitude: 27.7172,
      longitude: 85.324,
      elevationMeters: 1400,
      timeZone: "Asia/Kathmandu",
    },
    day,
  );
}

/**
 * Vedic day begins at local sunrise. Before sunrise, the previous civil date
 * is still the current day. The civil date is taken in the place's time zone.
 */
export function vedicDay(place: Place = placeById(DEFAULT_PLACE_ID), now = new Date()): string {
  const civil = localDate(now, place.timeZone);
  const sunrise = sunriseAt(place, civil);
  if (now.getTime() < sunrise.getTime()) return localDate(new Date(sunrise.getTime() - 12 * 60 * 60 * 1000), place.timeZone);
  return civil;
}

export function lagnaSidereal(date: Date, latitude: number, longitude: number): number {
  const time = Astronomy.MakeTime(date);
  const gstHours = Astronomy.SiderealTime(time);
  const lstHours = (gstHours + longitude / 15 + 24) % 24;
  const ramc = (lstHours * 15 * Math.PI) / 180;
  const lat = (Math.max(-89.999, Math.min(89.999, latitude)) * Math.PI) / 180;
  const eps = (Astronomy.e_tilt(time).tobl * Math.PI) / 180;
  const y = Math.cos(ramc);
  const x = -Math.sin(ramc) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps);
  let tropical = (Math.atan2(y, x) * 180) / Math.PI;
  if (tropical < 0) tropical += 360;
  return norm360(tropical - lahiriAyanamsa(date));
}

export function aspectsFrom(id: GrahaId): number[] {
  if (id === "mangal") return [4, 7, 8];
  if (id === "guru") return [5, 7, 9];
  if (id === "shani") return [3, 7, 10];
  if (id === "rahu" || id === "ketu") return [5, 7, 9];
  return [7];
}

export function drishtiHouses(planetRashi: number, targetRashi: number, id: GrahaId): boolean {
  const house = ((targetRashi - planetRashi + 12) % 12) + 1;
  return aspectsFrom(id).includes(house);
}
