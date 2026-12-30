import type { Lang } from "@/lib/site";

export const SEARCH_RADIUS_METERS = 50 * 1609.344;

export type MapMarker = {
  id: string;
  name: string;
  kind: "registered" | "osm";
  typeLabel: string;
  latitude: number;
  longitude: number;
  distanceLabel: string;
  href?: string;
  address?: string;
  directionsUrl?: string;
};

export function mapsApiKey() {
  return process.env.GOOGLE_MAPS_API_KEY?.trim() || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";
}

export function directionsUrl(query: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function cityDirectionsQuery(row: { city: string; region: string; country: string }) {
  return [row.city, row.region, row.country].map((part) => part.trim()).filter(Boolean).join(", ");
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mapCopy(lang: Lang) {
  if (lang === "hi") {
    return {
      list: "सूची",
      map: "नक्शा",
      viewProfile: "प्रोफ़ाइल देखें",
      directions: "दिशा-निर्देश",
      getDirections: "दिशा-निर्देश पाएँ",
      moreOnline: (count: string) => `${count} और ऑनलाइन उपलब्ध`,
      registered: "पंजीकृत",
      osm: "मानचित्र सूची",
      location: "स्थान",
    };
  }
  if (lang === "ne") {
    return {
      list: "सूची",
      map: "नक्सा",
      viewProfile: "प्रोफाइल हेर्नुहोस्",
      directions: "बाटो",
      getDirections: "बाटो हेर्नुहोस्",
      moreOnline: (count: string) => `${count} थप अनलाइन उपलब्ध`,
      registered: "दर्ता भएको",
      osm: "नक्सा सूची",
      location: "स्थान",
    };
  }
  return {
    list: "List",
    map: "Map",
    viewProfile: "View profile",
    directions: "Directions",
    getDirections: "Get directions",
    moreOnline: (count: string) => `${count} more available online`,
    registered: "Registered",
    osm: "Map listing",
    location: "Location",
  };
}

export function countLabel(count: number, lang: Lang) {
  const raw = String(count);
  if (lang === "en") return raw;
  return raw.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit);
}
