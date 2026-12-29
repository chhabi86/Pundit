export const SITE_NAME = "MandavPanchang";
export const SITE_NAME_NE = "माण्डव पञ्चाङ्ग";
export const ASTROLOGER_NAME = "Chhabi Sharma";
export const LANG_COOKIE = "bajgain_lang";
export const ADMIN_COOKIE = "bajgain_admin";

export type Lang = "en" | "ne";

export function isLang(value: string | undefined | null): value is Lang {
  return value === "en" || value === "ne";
}
