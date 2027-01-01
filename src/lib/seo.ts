import type { Metadata } from "next";
import { brandName, langUrl, SITE_NAME_HI, SITE_NAME_NE, type Lang } from "@/lib/site";

type Copy = { title: string; description: string };

const PAGES: Record<string, Record<"en" | "ne", Copy>> = {
  "/": {
    en: {
      title: "Mandav Panchang – Nepali Patro, Rashifal, Lagan & Kundli",
      description: "Mandav Panchang — Jyotish, pandits and purohits, temples, patro and daily rashifal.",
    },
    ne: {
      title: "माण्डव पञ्चाङ्ग – नेपाली पात्रो, राशिफल, लगन र कुण्डली",
      description: "माण्डव पञ्चाङ्ग — ज्योतिष, पण्डित-पुरोहित, मन्दिर, पात्रो र दैनिक राशिफल।",
    },
  },
  "/patro": {
    en: {
      title: "Nepali Patro (Bikram Sambat calendar) – Mandav Panchang",
      description: "Mandav Panchang Nepali Patro shows the Bikram Sambat calendar with tithi, nakshatra, sunrise, festivals, and the selected day's panchang for your place.",
    },
    ne: {
      title: "नेपाली पात्रो (विक्रम संवत्) – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको नेपाली पात्रोमा विक्रम संवत्, तिथि, नक्षत्र, सूर्योदय, चाडपर्व र छानिएको स्थानको दैनिक पञ्चाङ्ग हेर्नुहोस्।",
    },
  },
  "/rashifal": {
    en: {
      title: "Aajako Rashifal / Daily Horoscope – Mandav Panchang",
      description: "Mandav Panchang Aajako Rashifal gives the daily horoscope for all twelve rashis, with the day's colour and practical notes for the selected place.",
    },
    ne: {
      title: "आजको राशिफल – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको आजको राशिफलमा बाह्रै राशिको दैनिक फल, रङ र छानिएको स्थानअनुसारको टिप्पणी पढ्नुहोस्।",
    },
  },
  "/lagan": {
    en: {
      title: "Lagan and Sait – Mandav Panchang",
      description: "Mandav Panchang lists lagan and sait for the month from Muhurta-Bhaskar and Jyotih Sara, including optional family details for a personal reading.",
    },
    ne: {
      title: "लगन र साइत – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा मुहूर्त-भास्कर र ज्योतिःसार अनुसार यस महिनाका लगन र साइत हेर्नुहोस्, र चाहेमा पारिवारिक विवरणले व्यक्तिगत साइत बनाउनुहोस्।",
    },
  },
  "/kundli": {
    en: {
      title: "Kundli and Cheena – Mandav Panchang",
      description: "Mandav Panchang calculates a kundli and traditional Nepali cheena with lagna, graha positions, and dasha for the birth date, time, and place.",
    },
    ne: {
      title: "कुण्डली र चिना – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गले जन्म मिति, समय र स्थानअनुसार लग्न, ग्रहस्थिति र दशासहित कुण्डली र परम्परागत नेपाली चिना निकाल्छ।",
    },
  },
  "/matching": {
    en: {
      title: "Kundli Matching – Mandav Panchang",
      description: "Mandav Panchang matches two birth charts with the Jyotih Sara guna milan, including dosha notes and the combined score.",
    },
    ne: {
      title: "कुण्डली मिलान – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गले ज्योतिःसार गुण मिलानबाट दुई जनाको कुण्डली मिलाउँछ, दोष र कुल अङ्कसहित।",
    },
  },
  "/festivals": {
    en: {
      title: "Nepali Festivals – Mandav Panchang",
      description: "Mandav Panchang lists Nepali festivals for the year with local dates, tithi timing, and sait windows for the selected place.",
    },
    ne: {
      title: "नेपाली चाडपर्व – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा वर्षभरिका नेपाली चाडपर्व, स्थानीय मिति, तिथिको समय र छानिएको स्थानको साइत हेर्नुहोस्।",
    },
  },
  "/ekadashi": {
    en: {
      title: "Ekadashi Dates and Parana – Mandav Panchang",
      description: "Mandav Panchang lists each Ekadashi of the Vikram Samvat year for the selected place, with ghadi-pala from local sunrise, Dashami vedha, and the Parana window.",
    },
    ne: {
      title: "एकादशी मिति र पारण – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा छानिएको स्थानको स्थानीय सूर्योदयअनुसार विक्रम संवत् का एकादशी, घडी-पला, दशमी वेध र पारण हेर्नुहोस्।",
    },
  },
  "/temples": {
    en: {
      title: "Hindu Temples Nearby – Mandav Panchang",
      description: "Mandav Panchang searches real Hindu temples near the selected state or province, with address, distance, and map links.",
    },
    ne: {
      title: "नजिकका हिन्दू मन्दिर – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गले छानिएको राज्य वा प्रदेश नजिकका वास्तविक हिन्दू मन्दिर, ठेगाना, दूरी र नक्सासहित खोज्छ।",
    },
  },
  "/pandits": {
    en: {
      title: "Pandit Directory – Mandav Panchang",
      description: "Mandav Panchang lists approved pandits and can match a local pandit for a ritual, in person or online.",
    },
    ne: {
      title: "पण्डित सूची – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा स्वीकृत पण्डित हेर्नुहोस्, र कर्मकाण्डका लागि स्थानीय पण्डित मिलाउन सकिन्छ।",
    },
  },
  "/pandits/book": {
    en: {
      title: "Book a Pandit – Mandav Panchang",
      description: "Mandav Panchang lets you book an approved pandit for a ritual, choosing the place, date, and an available time.",
    },
    ne: {
      title: "पण्डित बुक गर्नुहोस् – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गबाट कर्मकाण्डका लागि स्वीकृत पण्डित, स्थान, मिति र उपलब्ध समय छानेर बुक गर्नुहोस्।",
    },
  },
  "/pandits/join": {
    en: {
      title: "Register as a Pandit – Mandav Panchang",
      description: "Mandav Panchang accepts pandit registrations for review before a profile appears in the public directory.",
    },
    ne: {
      title: "पण्डित दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा पण्डित दर्ता पठाउनुहोस्। समीक्षापछि मात्र प्रोफाइल सार्वजनिक सूचीमा देखिन्छ।",
    },
  },
  "/jyotish": {
    en: {
      title: "Jyotish Directory – Mandav Panchang",
      description: "Mandav Panchang lists approved Jyotish and can match a local Jyotish for an in-person or online sitting.",
    },
    ne: {
      title: "ज्योतिष सूची – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा स्वीकृत ज्योतिष हेर्नुहोस्, र प्रत्यक्ष वा अनलाइन बैठकका लागि स्थानीय ज्योतिष मिलाउन सकिन्छ।",
    },
  },
  "/jyotish/join": {
    en: {
      title: "Register as a Jyotish – Mandav Panchang",
      description: "Mandav Panchang accepts Jyotish registrations for review before a profile appears in the public directory.",
    },
    ne: {
      title: "ज्योतिष दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा ज्योतिष दर्ता पठाउनुहोस्। समीक्षापछि मात्र प्रोफाइल सार्वजनिक सूचीमा देखिन्छ।",
    },
  },
  "/register": {
    en: {
      title: "Register a Pandit, Jyotish, or Temple – Mandav Panchang",
      description: "Mandav Panchang accepts pandit, Jyotish, and temple registrations. Approved profiles appear first when visitors search.",
    },
    ne: {
      title: "पण्डित, ज्योतिष र मन्दिर दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा पण्डित, ज्योतिष र मन्दिर दर्ता गर्न सकिन्छ। स्वीकृत प्रोफाइल खोज्दा पहिले देखिन्छ।",
    },
  },
  "/register/pandit": {
    en: {
      title: "Pandit Registration – Mandav Panchang",
      description: "Mandav Panchang pandit registration collects rituals, contact details, and service area for review before the profile is public.",
    },
    ne: {
      title: "पण्डित दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको पण्डित दर्तामा कर्मकाण्ड, सम्पर्क र सेवा क्षेत्र पठाइन्छ। समीक्षापछि प्रोफाइल सार्वजनिक हुन्छ।",
    },
  },
  "/register/jyotish": {
    en: {
      title: "Jyotish Registration – Mandav Panchang",
      description: "Mandav Panchang Jyotish registration collects services, contact details, and service area for review before the profile is public.",
    },
    ne: {
      title: "ज्योतिष दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको ज्योतिष दर्तामा सेवा, सम्पर्क र सेवा क्षेत्र पठाइन्छ। समीक्षापछि प्रोफाइल सार्वजनिक हुन्छ।",
    },
  },
  "/register/temple": {
    en: {
      title: "Temple Registration – Mandav Panchang",
      description: "Mandav Panchang temple registration collects the temple address, contact, and pujas for review before the listing is public.",
    },
    ne: {
      title: "मन्दिर दर्ता – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको मन्दिर दर्तामा ठेगाना, सम्पर्क र पूजा पठाइन्छ। समीक्षापछि सूची सार्वजनिक हुन्छ।",
    },
  },
  "/ask": {
    en: {
      title: "Ask a Question – Mandav Panchang",
      description: "Mandav Panchang receives a question for the Jyotish, with optional birth date, time, and place.",
    },
    ne: {
      title: "प्रश्न सोध्नुहोस् – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गमा ज्योतिषलाई प्रश्न पठाउनुहोस्। जन्म मिति, समय र स्थान ऐच्छिक छन्।",
    },
  },
  "/book": {
    en: {
      title: "Book a Jyotish – Mandav Panchang",
      description: "Mandav Panchang books a local Jyotish for an in-person visit or an online sitting, with birth details for the reading.",
    },
    ne: {
      title: "ज्योतिष बुक गर्नुहोस् – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गबाट प्रत्यक्ष वा अनलाइन बैठकका लागि स्थानीय ज्योतिष बुक गर्नुहोस्, र कुण्डलीका लागि जन्म विवरण दिनुहोस्।",
    },
  },
  "/terms": {
    en: {
      title: "Terms of Use – Mandav Panchang",
      description: "Mandav Panchang terms of use, including zero tolerance for objectionable content and review of reports within 24 hours.",
    },
    ne: {
      title: "प्रयोगका सर्त – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गका प्रयोगका सर्त: आपत्तिको विषयवस्तुमा शून्य सहनशीलता र २४ घण्टाभित्र उजुरी समीक्षा।",
    },
  },
  "/privacy": {
    en: {
      title: "Privacy Policy – Mandav Panchang",
      description: "Mandav Panchang privacy policy for the website and the iPhone and Android apps, including location, notifications, and contact details.",
    },
    ne: {
      title: "गोपनीयता नीति – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको वेबसाइट र मोबाइल एपको गोपनीयता नीति: स्थान, सूचना र सम्पर्क विवरण।",
    },
  },
  "/about": {
    en: {
      title: "About – Mandav Panchang",
      description: "About Mandav Panchang, the Nepali patro, rashifal, kundli, and local Jyotish service published for visitors in Nepal and abroad.",
    },
    ne: {
      title: "बारेमा – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गको परिचय: नेपाली पात्रो, राशिफल, कुण्डली र स्थानीय ज्योतिष सेवा।",
    },
  },
  "/services": {
    en: {
      title: "Services – Mandav Panchang",
      description: "Mandav Panchang services include the Nepali patro, rashifal, kundli, matching, questions, and booking a Jyotish or pandit.",
    },
    ne: {
      title: "सेवाहरू – माण्डव पञ्चाङ्ग",
      description: "माण्डव पञ्चाङ्गका सेवामा नेपाली पात्रो, राशिफल, कुण्डली, मिलान, प्रश्न र ज्योतिष वा पण्डित बुकिङ छन्।",
    },
  },
  "/contact": {
    en: {
      title: "Contact – Mandav Panchang",
      description: "Contact Mandav Panchang to ask a question, book a sitting, or reach the Jyotish service.",
    },
    ne: {
      title: "सम्पर्क – माण्डव पञ्चाङ्ग",
      description: "प्रश्न सोध्न, बैठक बुक गर्न वा ज्योतिष सेवासँग सम्पर्क गर्न माण्डव पञ्चाङ्गको सम्पर्क पृष्ठ प्रयोग गर्नुहोस्।",
    },
  },
};

const PAGES_HI: Record<string, Copy> = {
  "/": { title: "माण्डव पंचांग – पंचांग, राशिफल, लग्न और कुंडली", description: "माण्डव पंचांग — ज्योतिष, पंडित और पुरोहित, मंदिर, पंचांग और दैनिक राशिफल।" },
  "/patro": { title: "पंचांग (विक्रम संवत्) – माण्डव पंचांग", description: "माण्डव पंचांग में विक्रम संवत्, तिथि, नक्षत्र, सूर्योदय, पर्व और चुने स्थान का दैनिक पंचांग देखें।" },
  "/rashifal": { title: "आज का राशिफल – माण्डव पंचांग", description: "माण्डव पंचांग के आज के राशिफल में बारहों राशियों का दैनिक फल, रंग और चुने स्थान की टिप्पणी पढ़ें।" },
  "/lagan": { title: "लग्न और साइत – माण्डव पंचांग", description: "माण्डव पंचांग में मुहूर्त-भास्कर और ज्योतिःसार के अनुसार इस महीने के लग्न और साइत देखें।" },
  "/kundli": { title: "कुंडली और चीना – माण्डव पंचांग", description: "माण्डव पंचांग जन्म तिथि, समय और स्थान से लग्न, ग्रह स्थिति और दशा सहित कुंडली और पारंपरिक चीना निकालता है।" },
  "/matching": { title: "कुंडली मिलान – माण्डव पंचांग", description: "माण्डव पंचांग ज्योतिःसार गुण मिलान से दो कुंडलियाँ मिलाता है, दोष और कुल अंक सहित।" },
  "/festivals": { title: "पर्व – माण्डव पंचांग", description: "माण्डव पंचांग में वर्ष के पर्व, स्थानीय तिथि, तिथि का समय और चुने स्थान का साइत देखें।" },
  "/ekadashi": { title: "एकादशी तिथि और पारण – माण्डव पंचांग", description: "माण्डव पंचांग में चुने स्थान के स्थानीय सूर्योदय से विक्रम संवत् की एकादशी, घड़ी-पल, दशमी वेध और पारण देखें।" },
  "/temples": { title: "पास के हिंदू मंदिर – माण्डव पंचांग", description: "माण्डव पंचांग चुने राज्य या प्रांत के पास वास्तविक हिंदू मंदिर, पता, दूरी और नक्शे के साथ खोजता है।" },
  "/pandits": { title: "पंडित सूची – माण्डव पंचांग", description: "माण्डव पंचांग में स्वीकृत पंडित देखें, और कर्म के लिए स्थानीय पंडित मिलाया जा सकता है।" },
  "/pandits/book": { title: "पंडित बुक करें – माण्डव पंचांग", description: "माण्डव पंचांग से कर्म के लिए स्वीकृत पंडित, स्थान, तिथि और उपलब्ध समय चुनकर बुक करें।" },
  "/pandits/join": { title: "पंडित पंजीकरण – माण्डव पंचांग", description: "माण्डव पंचांग में पंडित पंजीकरण भेजें। समीक्षा के बाद ही प्रोफ़ाइल सार्वजनिक सूची में दिखती है।" },
  "/jyotish": { title: "ज्योतिष सूची – माण्डव पंचांग", description: "माण्डव पंचांग में स्वीकृत ज्योतिष देखें, और व्यक्तिगत या ऑनलाइन बैठक के लिए स्थानीय ज्योतिष मिलाया जा सकता है।" },
  "/jyotish/join": { title: "ज्योतिष पंजीकरण – माण्डव पंचांग", description: "माण्डव पंचांग में ज्योतिष पंजीकरण भेजें। समीक्षा के बाद ही प्रोफ़ाइल सार्वजनिक सूची में दिखती है।" },
  "/register": { title: "पंडित, ज्योतिष और मंदिर पंजीकरण – माण्डव पंचांग", description: "माण्डव पंचांग में पंडित, ज्योतिष और मंदिर दर्ज हो सकते हैं। स्वीकृत प्रोफ़ाइल खोज में पहले दिखती है।" },
  "/register/pandit": { title: "पंडित पंजीकरण – माण्डव पंचांग", description: "माण्डव पंचांग के पंडित पंजीकरण में कर्म, संपर्क और सेवा क्षेत्र भेजा जाता है।" },
  "/register/jyotish": { title: "ज्योतिष पंजीकरण – माण्डव पंचांग", description: "माण्डव पंचांग के ज्योतिष पंजीकरण में सेवा, संपर्क और सेवा क्षेत्र भेजा जाता है।" },
  "/register/temple": { title: "मंदिर पंजीकरण – माण्डव पंचांग", description: "माण्डव पंचांग के मंदिर पंजीकरण में पता, संपर्क और पूजा भेजी जाती है।" },
  "/ask": { title: "प्रश्न पूछें – माण्डव पंचांग", description: "माण्डव पंचांग में ज्योतिष को प्रश्न भेजें। जन्म तिथि, समय और स्थान वैकल्पिक हैं।" },
  "/book": { title: "ज्योतिष बुक करें – माण्डव पंचांग", description: "माण्डव पंचांग से व्यक्तिगत या ऑनलाइन बैठक के लिए स्थानीय ज्योतिष बुक करें, और कुंडली के लिए जन्म विवरण दें।" },
  "/terms": { title: "उपयोग की शर्तें – माण्डव पंचांग", description: "माण्डव पंचांग की उपयोग शर्तें: आपत्तिजनक सामग्री पर शून्य सहनशीलता और २४ घंटे में रिपोर्ट समीक्षा।" },
  "/privacy": { title: "गोपनीयता नीति – माण्डव पंचांग", description: "माण्डव पंचांग की वेबसाइट और मोबाइल ऐप की गोपनीयता नीति: स्थान, सूचना और संपर्क विवरण।" },
  "/about": { title: "परिचय – माण्डव पंचांग", description: "माण्डव पंचांग का परिचय: पंचांग, राशिफल, कुंडली और स्थानीय ज्योतिष सेवा।" },
  "/services": { title: "सेवाएँ – माण्डव पंचांग", description: "माण्डव पंचांग की सेवाओं में पंचांग, राशिफल, कुंडली, मिलान, प्रश्न और ज्योतिष या पंडित बुकिंग है।" },
  "/contact": { title: "संपर्क – माण्डव पंचांग", description: "प्रश्न पूछने, बैठक बुक करने या ज्योतिष सेवा से संपर्क के लिए माण्डव पंचांग का संपर्क पृष्ठ उपयोग करें।" },
};

export function pageCopy(path: string, lang: Lang): Copy {
  if (lang === "hi") return PAGES_HI[path] ?? PAGES_HI["/"];
  return PAGES[path]?.[lang] ?? PAGES["/"][lang];
}

export { brandName };

export async function pageMetadata(path: string, copy?: Copy): Promise<Metadata> {
  const { getLang } = await import("@/lib/lang");
  const lang = await getLang();
  const text = copy ?? pageCopy(path, lang);
  const url = langUrl(path, lang);
  const home = path === "/";
  return {
    title: { absolute: text.title },
    description: text.description,
    // Next.js drops the query string when a metadata URL path is "/", so the home
    // page writes its own canonical and hreflang tags.
    ...(home
      ? {}
      : {
          alternates: {
            canonical: url,
            languages: {
              en: langUrl(path, "en"),
              ne: langUrl(path, "ne"),
              hi: langUrl(path, "hi"),
              "x-default": langUrl(path, "en"),
            },
          },
        }),
    openGraph: {
      title: text.title,
      description: text.description,
      ...(home ? {} : { url }),
      siteName: brandName(lang),
      locale: lang === "hi" ? "hi_IN" : lang === "ne" ? "ne_NP" : "en_US",
      type: "website",
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Mandav Panchang",
    alternateName: [SITE_NAME_NE, SITE_NAME_HI],
    url: "https://mandavpanchang.com",
  };
}
