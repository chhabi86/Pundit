import { sql } from "./db";
import { placeById, resolvePlaceId } from "./places";

export type PanditProfile = {
  id: string;
  name: string;
  photo_url: string | null;
  bio_en: string;
  bio_ne: string;
  rituals: string;
  languages: string;
  experience_years: number;
  place_id: string;
  country: string;
  city: string;
  address: string;
  offers_in_person: boolean;
  offers_virtual: boolean;
  work_days: string;
  work_start: string;
  work_end: string;
  fee_note: string;
  fee_amount: number | null;
  commission_percent: number | null;
  featured: boolean;
  status: string;
  email: string | null;
  phone: string | null;
  is_sample: boolean;
};

const COLUMNS = `id, name, photo_url, bio_en, bio_ne, rituals, languages, experience_years,
  place_id, country, city, address, offers_in_person, offers_virtual, work_days, work_start, work_end,
  fee_note, fee_amount::float8 as fee_amount, commission_percent::float8 as commission_percent, featured,
  status, email, phone, is_sample`;

export const RITUALS = [
  "puja",
  "bratabandha",
  "wedding",
  "griha-pravesh",
  "shraddha",
  "satyanarayan",
] as const;

export type Ritual = (typeof RITUALS)[number];

function offersRitual(profile: PanditProfile, ritual: string) {
  if (!ritual || ritual === "any") return true;
  return profile.rituals
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .includes(ritual);
}

export async function listApprovedPandits(
  placeId: string,
  mode: "in_person" | "virtual" | "any",
  ritual = "any",
) {
  const place = placeById(placeId);
  const rows = await sql<PanditProfile>(
    `select ${COLUMNS} from pandit_profiles where status = 'approved' and is_sample = false order by featured desc, name`,
  );
  const modeOk = (row: PanditProfile) =>
    mode === "any" || (mode === "in_person" ? row.offers_in_person : row.offers_virtual);
  const local = rows.filter((row) => resolvePlaceId(row.place_id) === place.id && modeOk(row) && offersRitual(row, ritual));
  if (local.length > 0) return { scope: "city" as const, profiles: local };
  const country = rows.filter((row) => row.country === place.country && modeOk(row) && offersRitual(row, ritual));
  return { scope: country.length > 0 ? ("country" as const) : ("none" as const), profiles: country };
}

export async function listAllPandits() {
  return sql<PanditProfile>(`select ${COLUMNS} from pandit_profiles order by status, name`);
}

export async function getPandit(id: string) {
  const rows = await sql<PanditProfile>(`select ${COLUMNS} from pandit_profiles where id = $1`, [id]);
  return rows[0] ?? null;
}

export function publicPandit(profile: PanditProfile) {
  return {
    id: profile.id,
    name: profile.name,
    photo_url: profile.photo_url,
    bio_en: profile.bio_en,
    bio_ne: profile.bio_ne,
    rituals: profile.rituals,
    languages: profile.languages,
    experience_years: profile.experience_years,
    place_id: profile.place_id,
    country: profile.country,
    city: profile.city,
    address: profile.address,
    offers_in_person: profile.offers_in_person,
    offers_virtual: profile.offers_virtual,
    featured: profile.featured,
    status: profile.status,
    is_sample: profile.is_sample,
  };
}
