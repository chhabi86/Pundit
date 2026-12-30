import { cookies } from "next/headers";
import { sql } from "./db";
import type { DirectoryListing } from "./directory-listings";
import { normalizeContact, sessionFromToken } from "./premium";

export const PROVIDER_COOKIE = "bajgain_provider";

export type ProviderSession = {
  listing: DirectoryListing;
  contact: string;
};

const LISTING_COLUMNS = `id, kind, roles, status, full_name, photo_url, gender, birth_date, age, languages, gotra,
  experience_years, education, bio, phone, email, whatsapp, country, region, city, place_id, address,
  service_radius_km, offers_online, fee_range, rituals, rituals_other, services, services_other,
  deity, website, contact_person, timings, show_phone, show_email, show_whatsapp, consent_public,
  brings_samagri, samagri_price, samagri_currency`;

export async function listingForContact(contact: string) {
  const rows = await sql<DirectoryListing & { brings_samagri: boolean; samagri_price: string; samagri_currency: string }>(
    `select ${LISTING_COLUMNS} from directory_listings order by updated_at desc`,
  );
  return rows.find((row) => contactMatchesListing(row, contact)) ?? null;
}

export async function approvedListingForContact(contact: string) {
  const rows = await sql<DirectoryListing & { brings_samagri: boolean; samagri_price: string; samagri_currency: string }>(
    `select ${LISTING_COLUMNS} from directory_listings
     where status = 'approved'
     order by updated_at desc`,
  );
  return rows.find((row) => contactMatchesListing(row, contact)) ?? null;
}

export async function getProviderSession(request?: Request): Promise<ProviderSession | null> {
  const token = request
    ? cookieFrom(request.headers.get("cookie"), PROVIDER_COOKIE)
    : (await cookies()).get(PROVIDER_COOKIE)?.value;
  const session = await sessionFromToken(token);
  if (!session || session.kind !== "provider") return null;
  const listing = await approvedListingForContact(session.contact);
  if (!listing) return null;
  return { listing, contact: session.contact };
}

function cookieFrom(header: string | null, name: string) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export function publicListingPath(listing: { id: string; kind: string; roles: string }) {
  if (listing.kind === "temple") return `/temples/${listing.id}`;
  if (listing.roles.split(",").includes("pandit")) return `/pandits/${listing.id}`;
  return `/jyotish/${listing.id}`;
}

export function ownsListing(session: ProviderSession | null, listingId: string) {
  return Boolean(session && session.listing.id === listingId);
}

export function contactMatchesListing(listing: { email: string | null; phone: string | null }, raw: string) {
  const parsed = normalizeContact(raw);
  if (!parsed) return false;
  if (parsed.kind === "email") return (listing.email ?? "").toLowerCase() === parsed.contact;
  const phone = (listing.phone ?? "").replace(/[^\d+]/g, "");
  const digits = phone.replace(/\D/g, "");
  const normalized = phone.startsWith("+") ? `+${digits}` : digits;
  return normalized === parsed.contact;
}

export const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
export const IMAGE_MAX_BYTES = 1_500_000;
