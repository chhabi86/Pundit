import type { Lang } from "./site";

export type NavText = { ne: string; en: string; hi: string };

export type NavItem = NavText & { href: string };

/** Original production menu: same items, order, and bilingual labels. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/", ne: "गृहपृष्ठ", en: "Home", hi: "होम" },
  { href: "/patro", ne: "नेपाली पात्रो", en: "Nepali Patro", hi: "पंचांग" },
  { href: "/lagan", ne: "लगन र साइत", en: "Lagan & Sait", hi: "लग्न और साइत" },
  { href: "/festivals", ne: "चाडपर्व", en: "Festivals", hi: "पर्व" },
  { href: "/ekadashi", ne: "एकादशी", en: "Ekadashi", hi: "एकादशी" },
  { href: "/about", ne: "ज्योतिषीबारे", en: "About", hi: "परिचय" },
  { href: "/services", ne: "सेवाहरू", en: "Services", hi: "सेवाएँ" },
  { href: "/rashifal", ne: "दैनिक राशिफल", en: "Daily Rashifal", hi: "दैनिक राशिफल" },
  { href: "/kundli", ne: "कुण्डली", en: "Kundli", hi: "कुंडली" },
  { href: "/matching", ne: "गुण मिलान", en: "Matching", hi: "गुण मिलान" },
  { href: "/ask", ne: "प्रश्न सोध्नुहोस्", en: "Ask a Question", hi: "प्रश्न पूछें" },
  { href: "/jyotish", ne: "ज्योतिष", en: "Jyotish", hi: "ज्योतिष" },
  { href: "/pandits", ne: "पण्डित", en: "Pandits", hi: "पंडित" },
  { href: "/temples", ne: "मन्दिर", en: "Temples", hi: "मंदिर" },
  { href: "/book", ne: "समय लिनुहोस्", en: "Book Appointment", hi: "समय लें" },
  { href: "/contact", ne: "सम्पर्क", en: "Contact", hi: "संपर्क" },
];

export const ACCOUNT_LINKS: NavItem[] = [
  { href: "/provider", ne: "प्रदायक प्रवेश", en: "Provider sign-in", hi: "प्रदाता साइन-इन" },
  { href: "/kundli", ne: "प्रिमियम पहुँच", en: "Premium access", hi: "प्रीमियम पहुँच" },
];

export const FOOTER_LINKS: NavItem[] = [
  { href: "/privacy", ne: "गोपनीयता नीति", en: "Privacy policy", hi: "गोपनीयता नीति" },
  { href: "/register", ne: "दर्ता गर्नुहोस्", en: "Register", hi: "पंजीकरण" },
  { href: "/provider", ne: "प्रदायक प्रवेश", en: "Provider sign-in", hi: "प्रदाता साइन-इन" },
  { href: "/kundli", ne: "प्रिमियम पहुँच", en: "Premium access", hi: "प्रीमियम पहुँच" },
];

/** Previous flat-nav URLs, plus the account and legal pages that must stay reachable. */
export const EXISTING_PUBLIC_URLS = [
  "/",
  "/patro",
  "/lagan",
  "/festivals",
  "/ekadashi",
  "/about",
  "/services",
  "/rashifal",
  "/kundli",
  "/matching",
  "/ask",
  "/jyotish",
  "/pandits",
  "/temples",
  "/book",
  "/contact",
  "/privacy",
  "/register",
  "/provider",
  "/pandits/book",
  "/pandits/join",
  "/jyotish/join",
  "/register/pandit",
  "/register/jyotish",
  "/register/temple",
] as const;

export function navLabel(lang: Lang, text: NavText) {
  if (lang === "hi") return text.hi;
  if (lang === "ne") return text.ne;
  return text.en;
}

export function primaryHrefs() {
  return PRIMARY_NAV.map((item) => item.href);
}

export function chromeHrefs() {
  return [...primaryHrefs(), ...ACCOUNT_LINKS.map((item) => item.href), ...FOOTER_LINKS.map((item) => item.href)];
}

export function breadcrumbsFor(path: string, lang: Lang) {
  const home = { href: "/", label: lang === "hi" ? "होम" : lang === "ne" ? "गृहपृष्ठ" : "Home" };
  if (path === "/") return [home];
  if (path === "/chat") return [home, { href: "/chat", label: lang === "hi" ? "कुंडली सहायक" : lang === "ne" ? "कुण्डली सहायक" : "Kundli assistant" }];
  const item = PRIMARY_NAV.find((candidate) => path === candidate.href || (candidate.href !== "/" && path.startsWith(`${candidate.href}/`)));
  const extra = FOOTER_LINKS.find((candidate) => path === candidate.href || path.startsWith(`${candidate.href}/`));
  const current = item ?? extra;
  return [home, { href: current?.href ?? path, label: current ? navLabel(lang, current) : path }];
}
