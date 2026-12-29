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
      astrologer_name: "Mandav Panchang",
      tagline_en: "Jyotish, pandits and purohits, temples, patro and daily rashifal",
      tagline_ne: "ज्योतिष, पण्डित-पुरोहित, मन्दिर, पात्रो र दैनिक राशिफल",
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
