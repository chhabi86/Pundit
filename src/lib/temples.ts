import { sql } from "./db";
import { distanceKm, formatDistance } from "./geo";
import { placeById } from "./places";
import { safeHttpUrl } from "./validate";

export type Temple = {
  id: string;
  name: string;
  address: string;
  place_id: string;
  country: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  website: string | null;
  notes: string;
  featured: boolean;
  source: string;
  external_id: string | null;
  is_sample: boolean;
  status: string;
};

export type TempleResult = Temple & { distance_label: string | null; distance_km: number | null };

const COLUMNS = `id, name, address, place_id, country, city, latitude, longitude, phone, website, notes,
  featured, source, external_id, is_sample, status`;

export async function searchTemples(placeId: string) {
  const place = placeById(placeId);
  const rows = await sql<Temple>(`select ${COLUMNS} from temples where status = 'published' and is_sample = false`);
  const ranked = rows
    .map((temple) => {
      const hasPoint = temple.latitude !== null && temple.longitude !== null;
      const km = hasPoint
        ? distanceKm(place, { latitude: temple.latitude as number, longitude: temple.longitude as number })
        : null;
      return {
        ...temple,
        website: safeHttpUrl(temple.website),
        distance_km: km,
        distance_label: km === null ? null : formatDistance(km, place.country),
      };
    })
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      if (a.distance_km === null) return 1;
      if (b.distance_km === null) return -1;
      return a.distance_km - b.distance_km;
    });
  const nearby = ranked.filter((temple) => temple.distance_km !== null && temple.distance_km <= 80);
  if (nearby.length > 0) return { scope: "nearby" as const, temples: nearby };
  const country = ranked.filter((temple) => temple.country === place.country);
  return { scope: country.length > 0 ? ("country" as const) : ("none" as const), temples: country };
}

export async function listAllTemples() {
  return sql<Temple>(`select ${COLUMNS} from temples order by status, name`);
}
