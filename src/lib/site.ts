export const SITE_URL = "https://mandavpanchang.com";
export const SITE_NAME = "Mandav Panchang";
export const SITE_NAME_NE = "माण्डव पञ्चाङ्ग";
export const SITE_NAME_HI = "माण्डव पंचांग";
export const ASTROLOGER_NAME = "Mandav Panchang";
export const LANG_COOKIE = "bajgain_lang";
export const ADMIN_COOKIE = "bajgain_admin";

export type Lang = "en" | "ne" | "hi";

export function isLang(value: string | undefined | null): value is Lang {
  return value === "en" || value === "ne" || value === "hi";
}

export function usesDevanagari(lang: Lang) {
  return lang === "ne" || lang === "hi";
}

export function langUrl(path: string, lang: Lang) {
  const url = pageUrl(path);
  if (lang === "en") return url;
  return `${url}${url.includes("?") ? "&" : "?"}lang=${lang}`;
}

export function brandName(lang: Lang) {
  if (lang === "hi") return SITE_NAME_HI;
  if (lang === "ne") return SITE_NAME_NE;
  return SITE_NAME;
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
