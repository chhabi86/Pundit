export const SITE_URL = "https://mandavpanchang.com";
export const SITE_NAME = "Mandav Panchang";
export const SITE_NAME_NE = "माण्डव पञ्चाङ्ग";
export const ASTROLOGER_NAME = "Mandav Panchang";
export const LANG_COOKIE = "bajgain_lang";
export const ADMIN_COOKIE = "bajgain_admin";

export type Lang = "en" | "ne";

export function isLang(value: string | undefined | null): value is Lang {
  return value === "en" || value === "ne";
}

export function pageUrl(path: string) {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageSeo(path: string) {
  const url = pageUrl(path);
  return {
    alternates: { canonical: url },
    openGraph: { url },
  };
}
