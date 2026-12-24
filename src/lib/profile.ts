import { sql } from "./db";

export type SiteProfile = {
  astrologer_name: string;
  tagline_en: string;
  tagline_ne: string;
  about_en: string;
  about_ne: string;
  phone: string;
  email: string;
  address_en: string;
  address_ne: string;
  hours_en: string;
  hours_ne: string;
  is_sample: boolean;
};

export async function getProfile(): Promise<SiteProfile> {
  const rows = await sql<SiteProfile>(
    `select astrologer_name, tagline_en, tagline_ne, about_en, about_ne, phone, email,
            address_en, address_ne, hours_en, hours_ne, is_sample
     from site_profile where id = 1`,
  );
  return (
    rows[0] ?? {
      astrologer_name: "Chhabi Sharma",
      tagline_en: "Vedic astrology consultations",
      tagline_ne: "वैदिक ज्योतिष परामर्श",
      about_en: "",
      about_ne: "",
      phone: "",
      email: "",
      address_en: "",
      address_ne: "",
      hours_en: "",
      hours_ne: "",
      is_sample: true,
    }
  );
}
