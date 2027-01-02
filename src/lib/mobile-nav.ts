import { FOOTER_LINKS, PRIMARY_NAV, type NavItem } from "./nav";
import type { Lang } from "./site";
import { PLACES } from "./places";

export const MOBILE_TABS = [
  { href: "/", en: "Home", ne: "गृहपृष्ठ", hi: "होम", shortEn: "Home", shortNe: "गृह", shortHi: "होम" },
  { href: "/patro", en: "Nepali Patro", ne: "नेपाली पात्रो", hi: "पंचांग", shortEn: "Patro", shortNe: "पात्रो", shortHi: "पंचांग" },
  { href: "/kundli", en: "Kundli", ne: "कुण्डली", hi: "कुंडली", shortEn: "Kundli", shortNe: "कुण्डली", shortHi: "कुंडली" },
  { href: "/rashifal", en: "Daily Rashifal", ne: "दैनिक राशिफल", hi: "दैनिक राशिफल", shortEn: "Rashifal", shortNe: "राशिफल", shortHi: "राशिफल" },
] as const;

export const MOBILE_SECONDARY_TABS = [
  { href: "/lagan", en: "Lagan & Sait", ne: "लगन र साइत", hi: "लग्न और साइत", shortEn: "Lagan & Sait", shortNe: "लगन र साइत", shortHi: "लग्न और साइत" },
  { href: "/festivals", en: "Festivals", ne: "चाडपर्व", hi: "पर्व", shortEn: "Festivals", shortNe: "चाडपर्व", shortHi: "पर्व" },
  { href: "/matching", en: "Matching", ne: "गुण मिलान", hi: "गुण मिलान", shortEn: "Matching", shortNe: "गुण मिलान", shortHi: "गुण मिलान" },
  { href: "/pandits", en: "Pandits", ne: "पण्डित", hi: "पंडित", shortEn: "Pandits", shortNe: "पण्डित", shortHi: "पंडित" },
  { href: "/temples", en: "Temples", ne: "मन्दिर", hi: "मंदिर", shortEn: "Temples", shortNe: "मन्दिर", shortHi: "मंदिर" },
] as const;

const TAB_HREFS = new Set<string>([...MOBILE_TABS, ...MOBILE_SECONDARY_TABS].map((tab) => tab.href));

const COUNTRY_SHORT: Record<string, { en: string; ne: string }> = {
  Australia: { en: "AU", ne: "अष्ट्रेलिया" },
  Bangladesh: { en: "BD", ne: "बंगलादेश" },
  Bhutan: { en: "BT", ne: "भुटान" },
  Canada: { en: "CA", ne: "क्यानाडा" },
  Denmark: { en: "DK", ne: "डेनमार्क" },
  India: { en: "IN", ne: "भारत" },
  Indonesia: { en: "ID", ne: "इन्डोनेसिया" },
  Malaysia: { en: "MY", ne: "मलेसिया" },
  Nepal: { en: "NP", ne: "नेपाल" },
  "New Zealand": { en: "NZ", ne: "न्युजिल्यान्ड" },
  Pakistan: { en: "PK", ne: "पाकिस्तान" },
  "Sri Lanka": { en: "LK", ne: "श्रीलंका" },
  "United Arab Emirates": { en: "AE", ne: "युएई" },
  "United Kingdom": { en: "UK", ne: "बेलायत" },
  "United States": { en: "US", ne: "अमेरिका" },
};

export function moreMenuItems(hidePremium: boolean): NavItem[] {
  const pages = PRIMARY_NAV.filter((item) => !TAB_HREFS.has(item.href));
  const extraOrder = ["/register", "/provider", "/terms", "/privacy", "/kundli"];
  const extra = extraOrder.flatMap((href) => FOOTER_LINKS.filter((item) => {
    if (item.href !== href) return false;
    if (item.en === "Premium access") return !hidePremium;
    return true;
  }));
  return [...pages, ...extra];
}

export function placeChipLabel(placeId: string, lang: Lang) {
  const place = PLACES.find((item) => item.id === placeId) ?? PLACES[0];
  const city = lang === "en" ? place.city : lang === "hi" ? place.cityHi || place.cityNe : place.cityNe;
  const country = COUNTRY_SHORT[place.country];
  const short = country ? (lang === "en" ? country.en : country.ne) : lang === "en" ? place.country : place.countryNe;
  return `${city}, ${short}`;
}

export function tabIsActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function moreTabIsActive(pathname: string) {
  return ![...MOBILE_TABS, ...MOBILE_SECONDARY_TABS].some((tab) => tabIsActive(pathname, tab.href));
}
