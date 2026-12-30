import { sql } from "@/lib/db";

const USER_AGENT = "MandavPanchang/1.0 (provider search; https://bajgain-jotish.apps.grok.bot)";
const memory = globalThis as unknown as { geocodeMemory?: Map<string, { latitude: number; longitude: number } | null> };

function cache() {
  memory.geocodeMemory ??= new Map();
  return memory.geocodeMemory;
}

export async function geocodeQuery(query: string): Promise<{ latitude: number; longitude: number } | null> {
  const key = query.trim().toLowerCase();
  if (!key) return null;
  if (cache().has(key)) return cache().get(key) ?? null;
  const stored = await sql<{ latitude: number; longitude: number }>(
    "select latitude, longitude from geocode_cache where query = $1",
    [key],
  ).catch(() => []);
  if (stored[0]) {
    cache().set(key, stored[0]);
    return stored[0];
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("q", query);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    });
    if (!response.ok) return null;
    const rows = (await response.json()) as { lat?: string; lon?: string }[];
    const latitude = Number(rows[0]?.lat);
    const longitude = Number(rows[0]?.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      cache().set(key, null);
      return null;
    }
    const point = { latitude, longitude };
    cache().set(key, point);
    await sql(
      `insert into geocode_cache (query, latitude, longitude) values ($1, $2, $3)
       on conflict (query) do update set latitude = excluded.latitude, longitude = excluded.longitude`,
      [key, latitude, longitude],
    ).catch(() => undefined);
    return point;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function listingGeocodeQuery(row: { address: string; city: string; region: string; country: string }) {
  return [row.address, row.city, row.region, row.country].map((part) => part.trim()).filter(Boolean).join(", ");
}
