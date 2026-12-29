import type { Metadata } from "next";
import { pageUrl, SITE_NAME, SITE_NAME_NE, type Lang } from "@/lib/site";

type Copy = { title: string; description: string };

const PAGES: Record<string, Record<Lang, Copy>> = {
  "/": {
    en: {
      title: "MandavPanchang – Nepali Patro, Rashifal, Lagan & Kundli",
      description: "MandavPanchang publishes the Nepali patro, daily rashifal, lagan and sait, kundli, and matching, and helps visitors find a local Jyotish, pandit, or Hindu temple.",
    },
    ne: {
      title: "माण्डव पञ्चाङ्ग – नेपाली पात्रो, राशिफल, लगन र कुण्डली",
      description: "माण्डव पञ्चाङ्गले नेपाली पात्रो, दैनिक राशिफल, लगन र साइत, कुण्डली र गुण मिलान देखाउँछ, र स्थानीय ज्योतिष, पण्डित तथा हिन्दू मन्दिर खोज्न सहयोग गर्छ।",
    },
  },
  "/patro": {
    en: {
      title: "Nepali Patro (Bikram Sambat calendar) – MandavPanchang",
      description: "MandavPanchang Nepali Patro shows the Bikram Sambat calendar with tithi, nakshatra, sunrise, festivals, and the selected day's panchang for your place.",
    },
    ne: {
      title: "नेपाली पात्रो (विक्रम संवत्) – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको नेपाली पात्रोमा विक्रम संवत्, तिथि, नक्षत्र, सूर्योदय, चाडपर्व र छानिएको स्थानको दैनिक पञ्चाङ्ग हेर्नुहोस्।",
    },
  },
  "/rashifal": {
    en: {
      title: "Aajako Rashifal / Daily Horoscope – MandavPanchang",
      description: "MandavPanchang Aajako Rashifal gives the daily horoscope for all twelve rashis, with the day's colour and practical notes for the selected place.",
    },
    ne: {
      title: "आजको राशिफल – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको आजको राशिफलमा बाह्रै राशिको दैनिक फल, रङ र छानिएको स्थानअनुसारको टिप्पणी पढ्नुहोस्।",
    },
  },
  "/lagan": {
    en: {
      title: "Lagan and Sait – MandavPanchang",
      description: "MandavPanchang lists lagan and sait for the month from Muhurta-Bhaskar and Jyotih Sara, including optional family details for a personal reading.",
    },
    ne: {
      title: "लगन र साइत – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा मुहूर्त-भास्कर र ज्योतिःसार अनुसार यस महिनाका लगन र साइत हेर्नुहोस्, र चाहेमा पारिवारिक विवरणले व्यक्तिगत साइत बनाउनुहोस्।",
    },
  },
  "/kundli": {
    en: {
      title: "Kundli and Cheena – MandavPanchang",
      description: "MandavPanchang calculates a kundli and traditional Nepali cheena with lagna, graha positions, and dasha for the birth date, time, and place.",
    },
    ne: {
      title: "कुण्डली र चिना – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गले जन्म मिति, समय र स्थानअनुसार लग्न, ग्रहस्थिति र दशासहित कुण्डली र परम्परागत नेपाली चिना निकाल्छ।",
    },
  },
  "/matching": {
    en: {
      title: "Kundli Matching – MandavPanchang",
      description: "MandavPanchang matches two birth charts with the Jyotih Sara guna milan, including dosha notes and the combined score.",
    },
    ne: {
      title: "कुण्डली मिलान – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गले ज्योतिःसार गुण मिलानबाट दुई जनाको कुण्डली मिलाउँछ, दोष र कुल अङ्कसहित।",
    },
  },
  "/festivals": {
    en: {
      title: "Nepali Festivals – MandavPanchang",
      description: "MandavPanchang lists Nepali festivals for the year with local dates, tithi timing, and sait windows for the selected place.",
    },
    ne: {
      title: "नेपाली चाडपर्व – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा वर्षभरिका नेपाली चाडपर्व, स्थानीय मिति, तिथिको समय र छानिएको स्थानको साइत हेर्नुहोस्।",
    },
  },
  "/temples": {
    en: {
      title: "Hindu Temples Nearby – MandavPanchang",
      description: "MandavPanchang searches real Hindu temples near the selected state or province, with address, distance, and map links.",
    },
    ne: {
      title: "नजिकका हिन्दू मन्दिर – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गले छानिएको राज्य वा प्रदेश नजिकका वास्तविक हिन्दू मन्दिर, ठेगाना, दूरी र नक्सासहित खोज्छ।",
    },
  },
  "/pandits": {
    en: {
      title: "Pandit Directory – MandavPanchang",
      description: "MandavPanchang lists approved pandits and can match a local pandit for a ritual, in person or online.",
    },
    ne: {
      title: "पण्डित सूची – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा स्वीकृत पण्डित हेर्नुहोस्, र कर्मकाण्डका लागि स्थानीय पण्डित मिलाउन सकिन्छ।",
    },
  },
  "/pandits/book": {
    en: {
      title: "Book a Pandit – MandavPanchang",
      description: "MandavPanchang lets you book an approved pandit for a ritual, choosing the place, date, and an available time.",
    },
    ne: {
      title: "पण्डित बुक गर्नुहोस् – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गबाट कर्मकाण्डका लागि स्वीकृत पण्डित, स्थान, मिति र उपलब्ध समय छानेर बुक गर्नुहोस्।",
    },
  },
  "/pandits/join": {
    en: {
      title: "Register as a Pandit – MandavPanchang",
      description: "MandavPanchang accepts pandit registrations for review before a profile appears in the public directory.",
    },
    ne: {
      title: "पण्डित दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा पण्डित दर्ता पठाउनुहोस्। समीक्षापछि मात्र प्रोफाइल सार्वजनिक सूचीमा देखिन्छ।",
    },
  },
  "/jyotish": {
    en: {
      title: "Jyotish Directory – MandavPanchang",
      description: "MandavPanchang lists approved Jyotish and can match a local Jyotish for an in-person or online sitting.",
    },
    ne: {
      title: "ज्योतिष सूची – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा स्वीकृत ज्योतिष हेर्नुहोस्, र प्रत्यक्ष वा अनलाइन बैठकका लागि स्थानीय ज्योतिष मिलाउन सकिन्छ।",
    },
  },
  "/jyotish/join": {
    en: {
      title: "Register as a Jyotish – MandavPanchang",
      description: "MandavPanchang accepts Jyotish registrations for review before a profile appears in the public directory.",
    },
    ne: {
      title: "ज्योतिष दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा ज्योतिष दर्ता पठाउनुहोस्। समीक्षापछि मात्र प्रोफाइल सार्वजनिक सूचीमा देखिन्छ।",
    },
  },
  "/register": {
    en: {
      title: "Register a Pandit, Jyotish, or Temple – MandavPanchang",
      description: "MandavPanchang accepts pandit, Jyotish, and temple registrations. Approved profiles appear first when visitors search.",
    },
    ne: {
      title: "पण्डित, ज्योतिष र मन्दिर दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा पण्डित, ज्योतिष र मन्दिर दर्ता गर्न सकिन्छ। स्वीकृत प्रोफाइल खोज्दा पहिले देखिन्छ।",
    },
  },
  "/register/pandit": {
    en: {
      title: "Pandit Registration – MandavPanchang",
      description: "MandavPanchang pandit registration collects rituals, contact details, and service area for review before the profile is public.",
    },
    ne: {
      title: "पण्डित दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको पण्डित दर्तामा कर्मकाण्ड, सम्पर्क र सेवा क्षेत्र पठाइन्छ। समीक्षापछि प्रोफाइल सार्वजनिक हुन्छ।",
    },
  },
  "/register/jyotish": {
    en: {
      title: "Jyotish Registration – MandavPanchang",
      description: "MandavPanchang Jyotish registration collects services, contact details, and service area for review before the profile is public.",
    },
    ne: {
      title: "ज्योतिष दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको ज्योतिष दर्तामा सेवा, सम्पर्क र सेवा क्षेत्र पठाइन्छ। समीक्षापछि प्रोफाइल सार्वजनिक हुन्छ।",
    },
  },
  "/register/temple": {
    en: {
      title: "Temple Registration – MandavPanchang",
      description: "MandavPanchang temple registration collects the temple address, contact, and pujas for review before the listing is public.",
    },
    ne: {
      title: "मन्दिर दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको मन्दिर दर्तामा ठेगाना, सम्पर्क र पूजा पठाइन्छ। समीक्षापछि सूची सार्वजनिक हुन्छ।",
    },
  },
  "/ask": {
    en: {
      title: "Ask a Question – MandavPanchang",
      description: "MandavPanchang receives a question for the Jyotish, with optional birth date, time, and place.",
    },
    ne: {
      title: "प्रश्न सोध्नुहोस् – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा ज्योतिषलाई प्रश्न पठाउनुहोस्। जन्म मिति, समय र स्थान ऐच्छिक छन्।",
    },
  },
  "/book": {
    en: {
      title: "Book a Jyotish – MandavPanchang",
      description: "MandavPanchang books a local Jyotish for an in-person visit or an online sitting, with birth details for the reading.",
    },
    ne: {
      title: "ज्योतिष बुक गर्नुहोस् – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गबाट प्रत्यक्ष वा अनलाइन बैठकका लागि स्थानीय ज्योतिष बुक गर्नुहोस्, र कुण्डलीका लागि जन्म विवरण दिनुहोस्।",
    },
  },
  "/about": {
    en: {
      title: "About – MandavPanchang",
      description: "About MandavPanchang, the Nepali patro, rashifal, kundli, and local Jyotish service published for visitors in Nepal and abroad.",
    },
    ne: {
      title: "बारेमा – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको परिचय: नेपाली पात्रो, राशिफल, कुण्डली र स्थानीय ज्योतिष सेवा।",
    },
  },
  "/services": {
    en: {
      title: "Services – MandavPanchang",
      description: "MandavPanchang services include the Nepali patro, rashifal, kundli, matching, questions, and booking a Jyotish or pandit.",
    },
    ne: {
      title: "सेवाहरू – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गका सेवामा नेपाली पात्रो, राशिफल, कुण्डली, मिलान, प्रश्न र ज्योतिष वा पण्डित बुकिङ छन्।",
    },
  },
  "/contact": {
    en: {
      title: "Contact – MandavPanchang",
      description: "Contact MandavPanchang to ask a question, book a sitting, or reach the Jyotish service.",
    },
    ne: {
      title: "सम्पर्क – माण्डव पञ्चाङ्ग",
      description: "प्रश्न सोध्न, बैठक बुक गर्न वा ज्योतिष सेवासँग सम्पर्क गर्न माण्डव पञ्चाङ्गको सम्पर्क पृष्ठ प्रयोग गर्नुहोस्।",
    },
  },
};

export function pageCopy(path: string, lang: Lang): Copy {
  return PAGES[path]?.[lang] ?? PAGES["/"][lang];
}

export function brandName(lang: Lang) {
  return lang === "ne" ? SITE_NAME_NE : SITE_NAME;
}

export async function pageMetadata(path: string, copy?: Copy): Promise<Metadata> {
  const { getLang } = await import("@/lib/lang");
  const lang = await getLang();
  const text = copy ?? pageCopy(path, lang);
  const url = pageUrl(path);
  return {
    title: { absolute: text.title },
    description: text.description,
    alternates: { canonical: url },
    openGraph: {
      title: text.title,
      description: text.description,
      url,
      siteName: brandName(lang),
      locale: lang === "ne" ? "ne_NP" : "en_US",
      type: "website",
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: SITE_NAME_NE,
    url: "https://mandavpanchang.com",
  };
}
