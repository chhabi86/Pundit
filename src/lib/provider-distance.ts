import { distanceKm } from "@/lib/geo";

export const SEARCH_RADIUS_MILES = 50;
export const SEARCH_RADIUS_KM = SEARCH_RADIUS_MILES * 1.609344;

export type SearchPoint = { latitude: number; longitude: number };

export type ProviderPlace = {
  city: string;
  region: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
};

function same(left: string, right: string) {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

export function listingDistanceKm(provider: ProviderPlace, point: SearchPoint | null): number | null {
  if (provider.latitude == null || provider.longitude == null || !point) return null;
  return distanceKm(point, { latitude: provider.latitude, longitude: provider.longitude });
}

export function providerInArea(
  provider: ProviderPlace,
  search: {
    country: string;
    state: string;
    areaQuery: string;
    point: SearchPoint | null;
  },
): { match: boolean; distanceKm: number | null } {
  const distance = listingDistanceKm(provider, search.point);
  if (!same(provider.country, search.country)) return { match: false, distanceKm: distance };

  if (search.areaQuery.trim()) {
    if (distance != null) return { match: distance <= SEARCH_RADIUS_KM, distanceKm: distance };
    return {
      match: same(provider.city, search.areaQuery) && same(provider.region, search.state) && same(provider.country, search.country),
      distanceKm: null,
    };
  }

  if (search.state.trim()) {
    const inState = same(provider.region, search.state) || same(provider.city, search.state);
    return { match: inState, distanceKm: distance };
  }

  return { match: true, distanceKm: distance };
}

export function listingSearchBucket(
  provider: ProviderPlace & { offers_online?: boolean },
  search: {
    country: string;
    state: string;
    areaQuery: string;
    point: SearchPoint | null;
  },
): { bucket: "nearby" | "online" | "none"; distanceKm: number | null } {
  const nearby = providerInArea(provider, search);
  if (nearby.match) return { bucket: "nearby", distanceKm: nearby.distanceKm };
  if (provider.offers_online) {
    return { bucket: "online", distanceKm: listingDistanceKm(provider, search.point) };
  }
  return { bucket: "none", distanceKm: nearby.distanceKm };
}

export function formatProviderDistance(km: number, country: string, lang: "en" | "ne" | "hi") {
  const miles = country === "United States";
  const value = miles ? km * 0.621371 : km;
  const rounded = value < 10 ? value.toFixed(1) : String(Math.round(value));
  const digits = lang === "en" ? rounded : rounded.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit);
  if (lang === "ne") return miles ? `${digits} माइल टाढा` : `${digits} किमी टाढा`;
  if (lang === "hi") return miles ? `${digits} मील दूर` : `${digits} किमी दूर`;
  return miles ? `${digits} mi away` : `${digits} km away`;
}
