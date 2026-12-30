import { sql } from "@/lib/db";
import { isDevSite } from "@/lib/deployment";

const LISTINGS = [
  {
    id: "dev-pandit-etna",
    kind: "practitioner",
    roles: "pandit",
    full_name: "Dev Pandit Etna",
    bio: "Sample pandit for the dev site. Performs household rituals near Etna and Columbus.",
    languages: "Nepali, English",
    email: "dev-pandit-etna@example.com",
    country: "United States",
    region: "Ohio",
    city: "Etna",
    address: "112 Princess St",
    rituals: "bratabandha,satyanarayan,griha-pravesh",
    services: "",
    offers_online: false,
    latitude: 39.9573,
    longitude: -82.6818,
  },
  {
    id: "dev-jyotish-columbus",
    kind: "practitioner",
    roles: "jyotish",
    full_name: "Dev Jyotish Columbus",
    bio: "Sample Jyotish for the dev site. Kundli and matching near Columbus.",
    languages: "Nepali, Hindi, English",
    email: "dev-jyotish-columbus@example.com",
    country: "United States",
    region: "Ohio",
    city: "Columbus",
    address: "1 Capitol Square",
    rituals: "",
    services: "kundli,milan,muhurta",
    offers_online: false,
    latitude: 39.9612,
    longitude: -82.9988,
  },
  {
    id: "dev-temple-columbus",
    kind: "temple",
    roles: "",
    full_name: "Dev Columbus Temple",
    bio: "Sample temple for the dev site near Columbus.",
    languages: "English",
    email: "dev-temple-columbus@example.com",
    country: "United States",
    region: "Ohio",
    city: "Columbus",
    address: "3671 Hyatts Road",
    rituals: "",
    services: "",
    offers_online: false,
    latitude: 40.078,
    longitude: -82.92,
  },
  {
    id: "dev-pandit-virtual",
    kind: "practitioner",
    roles: "pandit",
    full_name: "Dev Virtual Pandit",
    bio: "Sample virtual pandit for the dev site. Offers online rituals from Kathmandu.",
    languages: "Nepali, English",
    email: "dev-pandit-virtual@example.com",
    country: "Nepal",
    region: "Bagmati",
    city: "Kathmandu",
    address: "Sample Marg",
    rituals: "satyanarayan,rudri",
    services: "",
    offers_online: true,
    latitude: 27.7172,
    longitude: 85.324,
  },
] as const;

export async function ensureDevSeed() {
  if (!(await isDevSite())) return;
  for (const row of LISTINGS) {
    await sql(
      `insert into directory_listings (
        id, kind, roles, status, full_name, languages, bio, email, country, region, city, address,
        rituals, services, offers_online, consent_public, show_email, latitude, longitude
      ) values ($1,$2,$3,'approved',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,true,false,$15,$16)
      on conflict (id) do nothing`,
      [
        row.id,
        row.kind,
        row.roles,
        row.full_name,
        row.languages,
        row.bio,
        row.email,
        row.country,
        row.region,
        row.city,
        row.address,
        row.rituals,
        row.services,
        row.offers_online,
        row.latitude,
        row.longitude,
      ],
    );
  }
}
