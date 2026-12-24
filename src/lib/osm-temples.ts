import { distanceKm, formatDistance } from "./geo";
import { placeById, type Place } from "./places";
import { safeHttpUrl } from "./validate";
import { VERIFIED_TEMPLES } from "./verified-temples";

export type LiveTemple = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  distance_label: string;
  phone: string | null;
  website: string | null;
  hours: string | null;
  osmUrl: string;
  mapsUrl: string;
  source: "osm" | "verified";
};

type CacheEntry = { expires: number; temples: LiveTemple[] };

const USER_AGENT = "BajgainJotish/1.0 (temple search; https://bajgain-jotish.apps.grok.bot)";
const CACHE_MS = 18 * 60 * 60 * 1000;
const cache = globalThis as unknown as { templeSearchCache?: Map<string, CacheEntry> };

function store() {
  cache.templeSearchCache ??= new Map();
  return cache.templeSearchCache;
}

function mapsUrl(lat: number, lon: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
}

function osmLink(type: string, id: number) {
  return `https://www.openstreetmap.org/${type}/${id}`;
}

async function fetchJson(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal, headers: { "User-Agent": USER_AGENT, ...(init.headers ?? {}) } });
    if (!response.ok) throw new Error(`upstream ${response.status}`);
    return response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function geocode(query: string, place: Place) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("q", `${query}, ${place.city}, ${place.country}`);
  const rows = (await fetchJson(url.toString(), { method: "GET" }, 8000)) as { lat?: string; lon?: string; display_name?: string }[];
  const hit = rows[0];
  const lat = Number(hit?.lat);
  const lon = Number(hit?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { latitude: lat, longitude: lon, label: hit.display_name ?? query };
}

function addressFromTags(tags: Record<string, string>, place: Place) {
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const city = tags["addr:city"] || tags["addr:town"] || tags["addr:village"] || "";
  const state = tags["addr:state"] || place.city.replace(/\s*\(.*\)$/, "");
  const parts = [street, city, state, tags["addr:postcode"], place.country].filter(Boolean);
  return {
    address: parts.join(", ") || `${place.city}, ${place.country}`,
    city: city || place.city,
    state,
  };
}

function looksHindu(tags: Record<string, string>) {
  const name = tags.name ?? "";
  if (!name.trim() || /^place of worship$/i.test(name.trim())) return false;
  const religion = (tags.religion ?? "").toLowerCase();
  if (religion && religion !== "hindu") return false;
  if (/church|mosque|gurudwara|sikh|jain|cathedral|chapel/i.test(name)) return false;
  if (religion === "hindu") return true;
  return /mandir|ashram|sanatan|pashupati|swaminarayan|iskcon|baps|hindu/i.test(name);
}

async function overpass(lat: number, lon: number, radiusM: number) {
  const query = `[out:json][timeout:20];
(
  nwr["amenity"="place_of_worship"]["religion"="hindu"](around:${radiusM},${lat},${lon});
  nwr["amenity"="place_of_worship"]["name"~"Mandir|Temple|Ashram|Sanatan|Pashupati|Shiva|Vishnu|Krishna|Durga|Ganesh|Hanuman|Swaminarayan|ISKCON|BAPS",i](around:${radiusM},${lat},${lon});
);
out center tags;`;
  const endpoints = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  let lastError: unknown;
  for (const endpoint of endpoints) {
    try {
      const body = new URLSearchParams({ data: query });
      return (await fetchJson(endpoint, { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } }, 18000)) as {
        elements?: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[];
      };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Overpass unavailable");
}

function toLive(
  item: {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
    phone: string | null;
    website: string | null;
    hours: string | null;
    osmUrl: string;
    source: "osm" | "verified";
  },
  origin: { latitude: number; longitude: number },
  country: string,
): LiveTemple {
  const km = distanceKm(origin, item);
  return {
    ...item,
    website: safeHttpUrl(item.website),
    distance_km: km,
    distance_label: formatDistance(km, country),
    mapsUrl: mapsUrl(item.latitude, item.longitude),
  };
}

function fallbackNear(origin: { latitude: number; longitude: number }, place: Place, radiusKm: number) {
  return VERIFIED_TEMPLES.filter((temple) => distanceKm(origin, temple) <= radiusKm).map((temple) =>
    toLive({ ...temple, hours: null, source: "verified" }, origin, place.country),
  );
}

export async function searchLiveTemples(placeId: string, query = "") {
  const place = placeById(placeId);
  let origin = { latitude: place.latitude, longitude: place.longitude };
  let label = `${place.city}, ${place.country}`;
  const trimmed = query.trim().slice(0, 80);
  if (trimmed) {
    try {
      const hit = await geocode(trimmed, place);
      if (hit) {
        origin = { latitude: hit.latitude, longitude: hit.longitude };
        label = hit.label;
      }
    } catch {
      // Keep the selected state coordinates if geocoding is unavailable.
    }
  }

  const cacheKey = `${origin.latitude.toFixed(3)},${origin.longitude.toFixed(3)}`;
  const cached = store().get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return { label, origin, source: "cache" as const, temples: cached.temples };
  }

  let live: LiveTemple[] = [];
  let radiusKm = 50;
  try {
    for (const radius of [50, 80]) {
      radiusKm = radius;
      const payload = await overpass(origin.latitude, origin.longitude, radius * 1000);
      live = (payload.elements ?? [])
        .filter((el) => looksHindu(el.tags ?? {}))
        .map((el) => {
          const tags = el.tags ?? {};
          const lat = el.lat ?? el.center?.lat;
          const lon = el.lon ?? el.center?.lon;
          if (lat === undefined || lon === undefined) return null;
          const addr = addressFromTags(tags, place);
          return toLive(
            {
              id: `osm-${el.type}-${el.id}`,
              name: tags.name,
              address: addr.address,
              city: addr.city,
              state: addr.state,
              country: place.country,
              latitude: lat,
              longitude: lon,
              phone: tags.phone || tags["contact:phone"] || null,
              website: tags.website || tags["contact:website"] || null,
              hours: tags.opening_hours || null,
              osmUrl: osmLink(el.type, el.id),
              source: "osm",
            },
            origin,
            place.country,
          );
        })
        .filter((row): row is LiveTemple => row !== null);
      if (live.length >= 3) break;
    }
  } catch {
    live = [];
  }

  const fallback = fallbackNear(origin, place, radiusKm);
  const seen = new Set(live.map((temple) => temple.name.toLowerCase().replace(/iskon/g, "iskcon")));
  const merged = [...live, ...fallback.filter((temple) => !seen.has(temple.name.toLowerCase()))]
    .filter((temple, index, rows) => rows.findIndex((row) => row.name.toLowerCase().replace(/iskon/g, "iskcon") === temple.name.toLowerCase().replace(/iskon/g, "iskcon")) === index)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, 30);
  store().set(cacheKey, { expires: Date.now() + CACHE_MS, temples: merged });
  return { label, origin, source: live.length > 0 ? ("osm" as const) : ("verified" as const), temples: merged };
}
