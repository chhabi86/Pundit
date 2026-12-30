import { sql } from "./db";
import { RITUAL_OPTIONS, SERVICE_OPTIONS } from "./directory-options";
import { placeById, type Place } from "./places";
import { clean, cleanMultiline, isDate, isEmail, isPhone, safeHttpUrl } from "./validate";

export { RITUAL_OPTIONS, SERVICE_OPTIONS, labelFor } from "./directory-options";

export type ListingKind = "practitioner" | "temple";
export type ListingStatus = "pending" | "approved" | "rejected";

export type DirectoryListing = {
  id: string;
  kind: ListingKind;
  roles: string;
  status: ListingStatus;
  full_name: string;
  photo_url: string | null;
  gender: string | null;
  birth_date: string | null;
  age: number | null;
  languages: string;
  gotra: string | null;
  experience_years: number | null;
  education: string | null;
  bio: string;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  country: string;
  region: string;
  city: string;
  place_id: string | null;
  address: string;
  service_radius_km: number | null;
  offers_online: boolean;
  fee_range: string | null;
  rituals: string;
  rituals_other: string | null;
  services: string;
  services_other: string | null;
  deity: string | null;
  website: string | null;
  contact_person: string | null;
  timings: string | null;
  show_phone: boolean;
  show_email: boolean;
  show_whatsapp: boolean;
  consent_public: boolean;
  hold_note?: string;
  held_at?: string | null;
  decided_by?: string;
};

const COLUMNS = `id, kind, roles, status, full_name, photo_url, gender, birth_date, age, languages, gotra,
  experience_years, education, bio, phone, email, whatsapp, country, region, city, place_id, address,
  service_radius_km, offers_online, fee_range, rituals, rituals_other, services, services_other,
  deity, website, contact_person, timings, show_phone, show_email, show_whatsapp, consent_public`;

export type PublicListing = Omit<DirectoryListing, "phone" | "email" | "whatsapp" | "birth_date" | "age" | "consent_public"> & {
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
};

function keysOf(value: unknown, allowed: readonly (readonly [string, string, string])[]) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const set = new Set(allowed.map((item) => item[0]));
  return [...new Set(raw.map((item) => String(item).trim()).filter((item) => set.has(item)))];
}

function optionalInt(value: unknown, max: number) {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.min(max, Math.round(parsed)));
}

export function parseListing(body: Record<string, unknown>, kind: ListingKind) {
  const fullName = clean(body.full_name, 120);
  const bio = cleanMultiline(body.bio, 2000);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 24);
  const whatsapp = clean(body.whatsapp, 24);
  const country = clean(body.country, 80);
  const region = clean(body.region, 80);
  const city = clean(body.city, 80);
  const address = clean(body.address, 200);
  const languages = clean(body.languages, 160);
  const consent = body.consent_public === true || body.consent_public === "yes" || body.consent_public === "on";
  if (!fullName || !country || !city || !address || !consent) return { error: "required" as const };
  if (kind === "practitioner" && (!bio || !languages)) return { error: "required" as const };
  if (!email && !phone) return { error: "contact" as const };
  if (email && !isEmail(email)) return { error: "email" as const };
  if (phone && !isPhone(phone)) return { error: "phone" as const };
  if (whatsapp && !isPhone(whatsapp)) return { error: "phone" as const };
  const roles = kind === "temple"
    ? ""
    : [body.role_pandit === true || body.role_pandit === "yes" || body.role_pandit === "on" ? "pandit" : "", body.role_jyotish === true || body.role_jyotish === "yes" || body.role_jyotish === "on" ? "jyotish" : ""]
        .filter(Boolean)
        .join(",");
  if (kind === "practitioner" && !roles) return { error: "required" as const };
  const rituals = keysOf(body.rituals, RITUAL_OPTIONS);
  const services = keysOf(body.services, SERVICE_OPTIONS);
  if (kind === "practitioner" && roles.includes("pandit") && rituals.length === 0 && !clean(body.rituals_other, 160)) {
    return { error: "required" as const };
  }
  if (kind === "practitioner" && roles.includes("jyotish") && services.length === 0 && !clean(body.services_other, 160)) {
    return { error: "required" as const };
  }
  const birth = clean(body.birth_date, 10);
  if (birth && !isDate(birth)) return { error: "required" as const };
  const placeId = clean(body.place_id, 40);
  return {
    error: null,
    value: {
      kind,
      roles,
      full_name: fullName,
      photo_url: safeHttpUrl(clean(body.photo_url, 300)),
      gender: clean(body.gender, 40) || null,
      birth_date: birth || null,
      age: optionalInt(body.age, 120),
      languages,
      gotra: clean(body.gotra, 80) || null,
      experience_years: optionalInt(body.experience_years, 80),
      education: clean(body.education, 200) || null,
      bio,
      phone: phone || null,
      email: email || null,
      whatsapp: whatsapp || null,
      country,
      region,
      city,
      place_id: placeId || null,
      address,
      service_radius_km: optionalInt(body.service_radius_km, 2000),
      offers_online: body.offers_online === true || body.offers_online === "yes" || body.offers_online === "on",
      fee_range: clean(body.fee_range, 80) || null,
      rituals: rituals.join(","),
      rituals_other: clean(body.rituals_other, 160) || null,
      services: services.join(","),
      services_other: clean(body.services_other, 160) || null,
      deity: clean(body.deity, 120) || null,
      website: safeHttpUrl(clean(body.website, 300)),
      contact_person: clean(body.contact_person, 120) || null,
      timings: clean(body.timings, 200) || null,
      show_phone: body.show_phone === true || body.show_phone === "yes" || body.show_phone === "on",
      show_email: body.show_email === true || body.show_email === "yes" || body.show_email === "on",
      show_whatsapp: body.show_whatsapp === true || body.show_whatsapp === "yes" || body.show_whatsapp === "on",
      consent_public: true,
    },
  };
}

export function publicListing(row: DirectoryListing): PublicListing {
  const visible = { ...row } as DirectoryListing & Partial<PublicListing>;
  delete (visible as { birth_date?: string | null }).birth_date;
  delete (visible as { age?: number | null }).age;
  delete (visible as { consent_public?: boolean }).consent_public;
  return {
    ...visible,
    phone: row.show_phone ? row.phone : null,
    email: row.show_email ? row.email : null,
    whatsapp: row.show_whatsapp ? row.whatsapp : null,
  };
}

export function placeRank(row: Pick<DirectoryListing, "place_id" | "country" | "city">, place: Place) {
  if (row.place_id && row.place_id === place.id) return 0;
  if (row.country === place.country && row.city.toLowerCase() === place.city.toLowerCase()) return 1;
  if (row.country === place.country) return 2;
  return 3;
}

export function sortListings<T extends Pick<DirectoryListing, "place_id" | "country" | "city" | "full_name">>(rows: T[], place: Place) {
  return [...rows].sort((a, b) => placeRank(a, place) - placeRank(b, place) || a.full_name.localeCompare(b.full_name));
}

function hasKey(list: string, key: string) {
  if (!key || key === "any") return true;
  return list.split(",").map((item) => item.trim()).includes(key);
}

export async function listApprovedListings(options: {
  placeId: string;
  role?: "pandit" | "jyotish" | "temple";
  ritual?: string;
  service?: string;
}) {
  const place = placeById(options.placeId);
  const rows = await sql<DirectoryListing>(`select ${COLUMNS} from directory_listings where status = 'approved' and consent_public = true`);
  const filtered = rows.filter((row) => {
    if (options.role === "temple") return row.kind === "temple";
    if (row.kind !== "practitioner") return false;
    if (options.role && !row.roles.split(",").includes(options.role)) return false;
    if (options.ritual && !hasKey(row.rituals, options.ritual) && !(options.ritual === "other" && row.rituals_other)) return false;
    if (options.service && !hasKey(row.services, options.service) && !(options.service === "other" && row.services_other)) return false;
    return true;
  });
  return sortListings(filtered, place).map(publicListing);
}

export async function getApprovedListing(id: string) {
  const rows = await sql<DirectoryListing>(
    `select ${COLUMNS} from directory_listings where id = $1 and status = 'approved' and consent_public = true`,
    [id],
  );
  return rows[0] ? publicListing(rows[0]) : null;
}

export async function listAllListings() {
  return sql<DirectoryListing>(
    `select ${COLUMNS}, hold_note, held_at::text as held_at, decided_by, created_at::text as created_at
     from directory_listings order by status, created_at desc`,
  );
}

export async function listApprovedPaths() {
  const rows = await sql<{ id: string; kind: string; roles: string }>(
    `select id, kind, roles from directory_listings where status = 'approved' and consent_public = true`,
  );
  return rows.flatMap((row) => {
    if (row.kind === "temple") return [`/temples/${row.id}`];
    const paths: string[] = [];
    if (row.roles.split(",").includes("pandit")) paths.push(`/pandits/${row.id}`);
    if (row.roles.split(",").includes("jyotish")) paths.push(`/jyotish/${row.id}`);
    return paths;
  });
}
