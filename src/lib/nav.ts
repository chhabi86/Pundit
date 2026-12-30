import type { Lang } from "./site";

export type NavText = { ne: string; en: string; hi: string };

export type NavItem = NavText & { href: string };

export type NavGroup = NavText & { id: string; items: NavItem[] };

export type NavEntry =
  | ({ kind: "link" } & NavItem)
  | ({ kind: "group" } & NavGroup);

export const PRIMARY_NAV: NavEntry[] = [
  { kind: "link", href: "/", ne: "गृहपृष्ठ", en: "Home", hi: "होम" },
  {
    kind: "group",
    id: "panchang",
    ne: "पञ्चाङ्ग",
    en: "Panchang",
    hi: "पंचांग",
    items: [
      { href: "/patro", ne: "नेपाली पात्रो", en: "Nepali Patro", hi: "नेपाली पात्रो" },
      { href: "/lagan", ne: "लगन र साइत", en: "Lagan & Sait", hi: "लग्न और साइत" },
      { href: "/festivals", ne: "चाडपर्व", en: "Festivals", hi: "पर्व" },
      { href: "/ekadashi", ne: "एकादशी", en: "Ekadashi", hi: "एकादशी" },
    ],
  },
  {
    kind: "group",
    id: "jyotish",
    ne: "ज्योतिष",
    en: "Jyotish",
    hi: "ज्योतिष",
    items: [
      { href: "/rashifal", ne: "दैनिक राशिफल", en: "Daily Rashifal", hi: "दैनिक राशिफल" },
      { href: "/kundli", ne: "कुण्डली र चिना", en: "Kundli & Cheena", hi: "कुंडली और चीना" },
      { href: "/matching", ne: "कुण्डली मिलान", en: "Kundli Matching", hi: "कुंडली मिलान" },
      { href: "/ask", ne: "प्रश्न सोध्नुहोस्", en: "Ask a Question", hi: "प्रश्न पूछें" },
    ],
  },
  {
    kind: "group",
    id: "directory",
    ne: "निर्देशिका",
    en: "Directory",
    hi: "निर्देशिका",
    items: [
      { href: "/pandits", ne: "पण्डित खोज्नुहोस्", en: "Find a Pandit", hi: "पंडित खोजें" },
      { href: "/jyotish", ne: "ज्योतिष खोज्नुहोस्", en: "Find a Jyotish", hi: "ज्योतिष खोजें" },
      { href: "/temples", ne: "मन्दिर खोज्नुहोस्", en: "Find a Temple", hi: "मंदिर खोजें" },
    ],
  },
  { kind: "link", href: "/services", ne: "सेवाहरू", en: "Services", hi: "सेवाएँ" },
  { kind: "link", href: "/book", ne: "परामर्श बुक गर्नुहोस्", en: "Book Consultation", hi: "परामर्श बुक करें" },
];

export const ACCOUNT_LINKS: NavItem[] = [
  { href: "/provider", ne: "प्रदायक प्रवेश", en: "Provider sign-in", hi: "प्रदाता साइन-इन" },
  { href: "/kundli", ne: "प्रिमियम पहुँच", en: "Premium access", hi: "प्रीमियम पहुँच" },
];

export const FOOTER_LINKS: NavItem[] = [
  { href: "/about", ne: "ज्योतिषीबारे", en: "About", hi: "परिचय" },
  { href: "/contact", ne: "सम्पर्क", en: "Contact", hi: "संपर्क" },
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
  return PRIMARY_NAV.flatMap((entry) => (entry.kind === "link" ? [entry.href] : entry.items.map((item) => item.href)));
}

export function chromeHrefs() {
  return [...primaryHrefs(), ...ACCOUNT_LINKS.map((item) => item.href), ...FOOTER_LINKS.map((item) => item.href)];
}

function sectionFor(path: string): { group?: NavGroup; item?: NavItem } {
  for (const entry of PRIMARY_NAV) {
    if (entry.kind === "link" && (path === entry.href || (entry.href !== "/" && path.startsWith(`${entry.href}/`)))) {
      return { item: entry };
    }
    if (entry.kind === "group") {
      const item = entry.items.find((candidate) => path === candidate.href || path.startsWith(`${candidate.href}/`));
      if (item) return { group: entry, item };
    }
  }
  const extra = FOOTER_LINKS.find((candidate) => path === candidate.href || path.startsWith(`${candidate.href}/`));
  return extra ? { item: extra } : {};
}

export function breadcrumbsFor(path: string, lang: Lang) {
  const home = { href: "/", label: lang === "hi" ? "होम" : lang === "ne" ? "गृहपृष्ठ" : "Home" };
  if (path === "/") return [home];
  const { group, item } = sectionFor(path);
  const crumbs = [home];
  if (group) crumbs.push({ href: group.items[0]?.href ?? "/", label: navLabel(lang, group) });
  if (item) crumbs.push({ href: item.href, label: navLabel(lang, item) });
  else crumbs.push({ href: path, label: path });
  return crumbs;
}
