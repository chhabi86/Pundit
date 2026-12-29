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
type OsmElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const USER_AGENT = "MandavPanchang/1.0 (temple search; https://bajgain-jotish.apps.grok.bot)";
const CACHE_MS = 18 * 60 * 60 * 1000;
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const HINDU_NAME = "Mandir|मन्दिर|Temple|Mahadev|Devi|Shiva|Vishnu|Durga|Kali|Krishna|Hanuman|Dham|Ashram|Pashupati|Pathibhara|Baraha";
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

function provinceName(place: Place) {
  return place.city.replace(/\s*\(.*\)$/, "").trim();
}

async function fetchJson(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...(init.headers ?? {}) },
    });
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
  const state = tags["addr:state"] || provinceName(place);
  const parts = [street, city, state, tags["addr:postcode"], place.country].filter(Boolean);
  return {
    address: parts.join(", ") || `${place.city}, ${place.country}`,
    city: city || place.city,
    state,
  };
}

function looksHindu(tags: Record<string, string>) {
  const name = `${tags.name ?? ""} ${tags["name:en"] ?? ""}`.trim();
  if (!name || /^place of worship$/i.test(name)) return false;
  const religion = (tags.religion ?? "").toLowerCase();
  if (religion && religion !== "hindu") return false;
  if (/church|mosque|gurudwara|sikh|jain|cathedral|chapel|gonpa|gompa|stupa|school|vidya|vidhya|college|campus|hotel|hospital|evangel|gospel|baptist|methodist|lutheran|presbyterian|fellowship|ministry/i.test(name)) {
    return false;
  }
  if (religion === "hindu") return true;
  return /mandir|मन्दिर|mahadev|devi|shiva|vishnu|durga|kali|krishna|hanuman|dham|ashram|pashupati|pathibhara|baraha|hindu/i.test(name);
}

async function overpass(lat: number, lon: number, radiusM: number) {
  const query = `[out:json][timeout:15];
(
  nwr["amenity"="place_of_worship"]["religion"="hindu"](around:${radiusM},${lat},${lon});
  nwr["amenity"="place_of_worship"]["name"~"${HINDU_NAME}",i](around:${radiusM},${lat},${lon});
);
out center tags;`;
  let lastError: unknown;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const body = new URLSearchParams({ data: query });
      return (await fetchJson(endpoint, { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } }, 20000)) as {
        elements?: OsmElement[];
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

function fromElements(elements: OsmElement[], place: Place, origin: { latitude: number; longitude: number }) {
  return elements
    .filter((el) => looksHindu(el.tags ?? {}))
    .map((el) => {
      const tags = el.tags ?? {};
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (lat === undefined || lon === undefined || !tags.name) return null;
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
}

async function nominatimTemples(place: Place, origin: { latitude: number; longitude: number }, query: string) {
  const area = query.trim() || `${provinceName(place)}, ${place.country}`;
  const searches = [`Mandir ${area}`, `temple ${area}`];
  const found: LiveTemple[] = [];
  for (const search of searches) {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "8");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("q", search);
    try {
      const rows = (await fetchJson(url.toString(), { method: "GET" }, 8000)) as {
        osm_type?: string;
        osm_id?: number;
        lat?: string;
        lon?: string;
        display_name?: string;
        name?: string;
        type?: string;
        class?: string;
      }[];
      for (const row of rows) {
        const lat = Number(row.lat);
        const lon = Number(row.lon);
        const name = row.name || row.display_name?.split(",")[0] || "";
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || !row.osm_type || !row.osm_id) continue;
        if (!looksHindu({ name, religion: "" })) continue;
        const type = row.osm_type === "node" || row.osm_type === "way" || row.osm_type === "relation" ? row.osm_type : "node";
        found.push(
          toLive(
            {
              id: `osm-${type}-${row.osm_id}`,
              name,
              address: row.display_name || `${place.city}, ${place.country}`,
              city: place.city,
              state: provinceName(place),
              country: place.country,
              latitude: lat,
              longitude: lon,
              phone: null,
              website: null,
              hours: null,
              osmUrl: osmLink(type, row.osm_id),
              source: "osm",
            },
            origin,
            place.country,
          ),
        );
      }
    } catch {
      // Try the next Nominatim query if this one fails.
    }
  }
  return found;
}

function sameProvince(templeState: string, place: Place) {
  const state = templeState.toLowerCase();
  const province = provinceName(place).toLowerCase();
  return state === province || state.includes(province) || province.includes(state);
}

function fallbackFor(origin: { latitude: number; longitude: number }, place: Place, radiusKm: number, provinceWide: boolean) {
  return VERIFIED_TEMPLES.filter((temple) => {
    if (temple.country !== place.country) return false;
    if (provinceWide && sameProvince(temple.state, place)) return true;
    return distanceKm(origin, temple) <= radiusKm;
  }).map((temple) => toLive({ ...temple, hours: null, source: temple.source ?? "verified" }, origin, place.country));
}

function dedupe(temples: LiveTemple[]) {
  const rows: LiveTemple[] = [];
  for (const temple of temples) {
    const name = temple.name.toLowerCase().replace(/iskon/g, "iskcon");
    const duplicate = rows.some((existing) => {
      if (existing.id === temple.id || existing.osmUrl === temple.osmUrl) return true;
      const existingName = existing.name.toLowerCase().replace(/iskon/g, "iskcon");
      return existingName === name && distanceKm(existing, temple) < 0.04;
    });
    if (!duplicate) rows.push(temple);
  }
  return rows;
}

export async function searchLiveTemples(placeId: string, query = "") {
  const place = placeById(placeId);
  let origin = { latitude: place.latitude, longitude: place.longitude };
  let label = `${place.city}, ${place.country}`;
  const trimmed = query.trim().slice(0, 80);
  const provinceWide = trimmed.length === 0;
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

  const radiusKm = provinceWide ? 100 : 50;
  const cacheKey = `${place.id}|${origin.latitude.toFixed(3)},${origin.longitude.toFixed(3)}|${radiusKm}`;
  const cached = store().get(cacheKey);
  if (cached && cached.expires > Date.now() && cached.temples.length > 0) {
    return { label, origin, source: "cache" as const, temples: cached.temples };
  }

  let live: LiveTemple[] = [];
  try {
    const payload = await overpass(origin.latitude, origin.longitude, radiusKm * 1000);
    live = fromElements(payload.elements ?? [], place, origin);
  } catch {
    live = [];
  }

  if (live.length < 3) {
    const extra = await nominatimTemples(place, origin, trimmed);
    live = dedupe([...live, ...extra]);
  }

  const fallback = fallbackFor(origin, place, radiusKm, provinceWide);
  const provinceVerified = provinceWide ? fallback.filter((temple) => sameProvince(temple.state, place)) : [];
  const merged = dedupe([...provinceVerified, ...live, ...fallback])
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, 30);
  const pinned = dedupe([...provinceVerified, ...merged]).slice(0, 30);
  if (pinned.length > 0) {
    store().set(cacheKey, { expires: Date.now() + CACHE_MS, temples: pinned });
  }
  return { label, origin, source: live.length > 0 ? ("osm" as const) : ("verified" as const), temples: pinned };
}
