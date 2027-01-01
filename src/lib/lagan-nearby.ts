import { sql } from "@/lib/db";
import { distanceKm } from "@/lib/geo";
import { formatProviderDistance, SEARCH_RADIUS_KM } from "@/lib/provider-distance";
import type { Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

export type NearbyGuide = {
  id: string;
  name: string;
  role: "pandit" | "jyotish";
  distanceLabel: string;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  href: string;
};

type GuideRow = {
  id: string;
  roles: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  show_phone: boolean;
  show_email: boolean;
  show_whatsapp: boolean;
  latitude: number | null;
  longitude: number | null;
};

export async function nearestApprovedGuide(place: Place, lang: Lang): Promise<NearbyGuide | null> {
  const rows = await sql<GuideRow>(
    `select id, roles, full_name, phone, email, whatsapp, show_phone, show_email, show_whatsapp, latitude, longitude
     from directory_listings
     where status = 'approved' and consent_public = true and kind = 'practitioner'`,
  );
  let best: { row: GuideRow; km: number; role: "pandit" | "jyotish" } | null = null;
  for (const row of rows) {
    const roles = row.roles.split(",").map((item) => item.trim());
    const role = roles.includes("jyotish") ? "jyotish" : roles.includes("pandit") ? "pandit" : null;
    if (!role || row.latitude == null || row.longitude == null) continue;
    const km = distanceKm(
      { latitude: place.latitude, longitude: place.longitude },
      { latitude: row.latitude, longitude: row.longitude },
    );
    if (km > SEARCH_RADIUS_KM) continue;
    if (!best || km < best.km || (km === best.km && row.full_name.localeCompare(best.row.full_name) < 0)) {
      best = { row, km, role };
    }
  }
  if (!best) return null;
  return {
    id: best.row.id,
    name: best.row.full_name,
    role: best.role,
    distanceLabel: formatProviderDistance(best.km, place.country, lang),
    phone: best.row.show_phone ? best.row.phone : null,
    email: best.row.show_email ? best.row.email : null,
    whatsapp: best.row.show_whatsapp ? best.row.whatsapp : null,
    href: best.role === "pandit" ? `/pandits/${best.row.id}` : `/jyotish/${best.row.id}`,
  };
}
