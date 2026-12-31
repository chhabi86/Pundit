import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import placeAdmin from "../../data/place-admin.json";
import { hasDevanagari, transliterateCityName } from "./city-devanagari";

export type GeoCity = {
  id: string;
  name: string;
  ascii: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1: string;
  timeZone: string;
  population: number;
  ne: string;
  hi: string;
};

type AdminMap = Record<string, { country: string; admin1: string }>;

const adminByPlace = placeAdmin as AdminMap;
let cities: GeoCity[] | null = null;
let byId: Map<string, GeoCity> | null = null;

function loadCities() {
  if (cities && byId) return;
  const file = path.join(process.cwd(), "data", "geonames-cities.tsv.gz");
  const text = gunzipSync(readFileSync(file)).toString("utf8");
  const rows: GeoCity[] = [];
  const index = new Map<string, GeoCity>();
  for (const line of text.split("\n")) {
    if (!line) continue;
    const [id, name, ascii, lat, lon, country, admin1, timeZone, population, ne, hi] = line.split("\t");
    const city: GeoCity = {
      id,
      name,
      ascii: ascii || name,
      latitude: Number(lat),
      longitude: Number(lon),
      country,
      admin1,
      timeZone,
      population: Number(population) || 0,
      ne: ne || "",
      hi: hi || "",
    };
    rows.push(city);
    index.set(id, city);
  }
  cities = rows;
  byId = index;
}

export function cityPlaceId(geonameId: string) {
  return `city:${geonameId}`;
}

export function geonameIdFromPlaceId(placeId: string) {
  return placeId.startsWith("city:") ? placeId.slice(5) : "";
}

export function cityByGeonameId(geonameId: string) {
  loadCities();
  return byId?.get(geonameId) ?? null;
}

export function adminForPlace(placeId: string) {
  return adminByPlace[placeId] ?? null;
}

export function placeIdForCity(city: GeoCity) {
  const match = Object.entries(adminByPlace).find(([, admin]) => admin.country === city.country && admin.admin1 === city.admin1);
  return match?.[0] ?? null;
}

export function cityName(city: GeoCity, lang: "en" | "ne" | "hi") {
  if (lang === "en") return city.name;
  const alternate = lang === "ne" ? city.ne : city.hi;
  if (alternate && hasDevanagari(alternate)) return alternate;
  return transliterateCityName(city.name, lang);
}

function searchKeys(city: GeoCity) {
  return [city.name, city.ascii, city.ne, city.hi, cityName(city, "ne"), cityName(city, "hi")];
}

function fold(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function searchCities(placeId: string, query: string, limit = 12) {
  const admin = adminForPlace(placeId);
  if (!admin) return [];
  loadCities();
  const needle = fold(query);
  const matches = (cities ?? []).filter((city) => {
    if (city.country !== admin.country || city.admin1 !== admin.admin1) return false;
    if (!needle) return true;
    return searchKeys(city).some((value) => fold(value).includes(needle));
  });
  matches.sort((left, right) => {
    const leftPrefix = needle && searchKeys(left).some((value) => fold(value).startsWith(needle)) ? 1 : 0;
    const rightPrefix = needle && searchKeys(right).some((value) => fold(value).startsWith(needle)) ? 1 : 0;
    if (leftPrefix !== rightPrefix) return rightPrefix - leftPrefix;
    return right.population - left.population;
  });
  return matches.slice(0, limit);
}

export function exampleCity(placeId: string) {
  const admin = adminForPlace(placeId);
  if (!admin) return null;
  loadCities();
  if (admin.country === "US" && admin.admin1 === "OH") {
    const columbus = byId?.get("4509177");
    if (columbus) return columbus;
  }
  let best: GeoCity | null = null;
  for (const city of cities ?? []) {
    if (city.country !== admin.country || city.admin1 !== admin.admin1) continue;
    if (!best || city.population > best.population) best = city;
  }
  return best;
}
