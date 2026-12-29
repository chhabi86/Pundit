export const KATHMANDU = {
  name: "Kathmandu",
  latitude: 27.7172,
  longitude: 85.324,
  elevationMeters: 1400,
  timeZone: "Asia/Kathmandu",
} as const;

export const RASHI_ORDER = [
  "mesh",
  "vrishabh",
  "mithun",
  "kark",
  "singh",
  "kanya",
  "tula",
  "vrishchik",
  "dhanu",
  "makar",
  "kumbh",
  "meen",
] as const;

export const NAKSHATRAS = [
  { en: "Ashwini", ne: "अश्विनी", lord: "ketu" },
  { en: "Bharani", ne: "भरणी", lord: "shukra" },
  { en: "Krittika", ne: "कृत्तिका", lord: "surya" },
  { en: "Rohini", ne: "रोहिणी", lord: "chandra" },
  { en: "Mrigashira", ne: "मृगशिरा", lord: "mangal" },
  { en: "Ardra", ne: "आर्द्रा", lord: "rahu" },
  { en: "Punarvasu", ne: "पुनर्वसु", lord: "guru" },
  { en: "Pushya", ne: "पुष्य", lord: "shani" },
  { en: "Ashlesha", ne: "आश्लेषा", lord: "budha" },
  { en: "Magha", ne: "मघा", lord: "ketu" },
  { en: "Purva Phalguni", ne: "पूर्वाफाल्गुनी", lord: "shukra" },
  { en: "Uttara Phalguni", ne: "उत्तराफाल्गुनी", lord: "surya" },
  { en: "Hasta", ne: "हस्त", lord: "chandra" },
  { en: "Chitra", ne: "चित्रा", lord: "mangal" },
  { en: "Swati", ne: "स्वाती", lord: "rahu" },
  { en: "Vishakha", ne: "विशाखा", lord: "guru" },
  { en: "Anuradha", ne: "अनुराधा", lord: "shani" },
  { en: "Jyeshtha", ne: "ज्येष्ठा", lord: "budha" },
  { en: "Mula", ne: "मूल", lord: "ketu" },
  { en: "Purva Ashadha", ne: "पूर्वाषाढा", lord: "shukra" },
  { en: "Uttara Ashadha", ne: "उत्तराषाढा", lord: "surya" },
  { en: "Shravana", ne: "श्रवण", lord: "chandra" },
  { en: "Dhanishta", ne: "धनिष्ठा", lord: "mangal" },
  { en: "Shatabhisha", ne: "शतभिषा", lord: "rahu" },
  { en: "Purva Bhadrapada", ne: "पूर्वाभाद्रपदा", lord: "guru" },
  { en: "Uttara Bhadrapada", ne: "उत्तराभाद्रपदा", lord: "shani" },
  { en: "Revati", ne: "रेवती", lord: "budha" },
] as const;

/** Pada syllables in nakshatra order. Regional lists differ slightly; this is the common Nepali/North Indian set. */
export const PADA_SYLLABLES = [
  ["Chu", "Che", "Cho", "La"],
  ["Li", "Lu", "Le", "Lo"],
  ["A", "I", "U", "E"],
  ["O", "Va", "Vi", "Vu"],
  ["Ve", "Vo", "Ka", "Ki"],
  ["Ku", "Gha", "Ng", "Chha"],
  ["Ke", "Ko", "Ha", "Hi"],
  ["Hu", "He", "Ho", "Da"],
  ["Di", "Du", "De", "Do"],
  ["Ma", "Mi", "Mu", "Me"],
  ["Mo", "Ta", "Ti", "Tu"],
  ["Te", "To", "Pa", "Pi"],
  ["Pu", "Sha", "Na", "Tha"],
  ["Pe", "Po", "Ra", "Ri"],
  ["Ru", "Re", "Ro", "Ta"],
  ["Ti", "Tu", "Te", "To"],
  ["Na", "Ni", "Nu", "Ne"],
  ["No", "Ya", "Yi", "Yu"],
  ["Ye", "Yo", "Bha", "Bhi"],
  ["Bhu", "Dha", "Pha", "Dha"],
  ["Bhe", "Bho", "Ja", "Ji"],
  ["Khi", "Khu", "Khe", "Kho"],
  ["Ga", "Gi", "Gu", "Ge"],
  ["Go", "Sa", "Si", "Su"],
  ["Se", "So", "Da", "Di"],
  ["Du", "Tha", "Jha", "Tra"],
  ["De", "Do", "Cha", "Chi"],
] as const;

export const PADA_SYLLABLES_NE = [
  ["चु", "चे", "चो", "ला"],
  ["ली", "लू", "ले", "लो"],
  ["अ", "इ", "उ", "ए"],
  ["ओ", "वा", "वि", "वु"],
  ["वे", "वो", "का", "कि"],
  ["कु", "घ", "ङ", "छ"],
  ["के", "को", "ह", "हि"],
  ["हु", "हे", "हो", "ड"],
  ["डि", "डु", "डे", "डो"],
  ["मा", "मि", "मु", "मे"],
  ["मो", "टा", "टि", "टु"],
  ["टे", "टो", "पा", "पि"],
  ["पु", "ष", "ण", "ठ"],
  ["पे", "पो", "रा", "रि"],
  ["रु", "रे", "रो", "ता"],
  ["ति", "तु", "ते", "तो"],
  ["ना", "नि", "नु", "ने"],
  ["नो", "या", "यि", "यु"],
  ["ये", "यो", "भा", "भि"],
  ["भु", "धा", "फा", "ढ"],
  ["भे", "भो", "जा", "जि"],
  ["खि", "खु", "खे", "खो"],
  ["गा", "गि", "गु", "गे"],
  ["गो", "सा", "सि", "सु"],
  ["से", "सो", "दा", "दि"],
  ["दु", "थ", "झ", "त्र"],
  ["दे", "दो", "चा", "चि"],
] as const;

export const TITHI_EN = [
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
  "Purnima",
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
  "Amavasya",
];

export const TITHI_NE = [
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पञ्चमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "पूर्णिमा",
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पञ्चमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "औंसी",
];

export const YOGA_EN = [
  "Vishkumbha",
  "Priti",
  "Ayushman",
  "Saubhagya",
  "Shobhana",
  "Atiganda",
  "Sukarma",
  "Dhriti",
  "Shula",
  "Ganda",
  "Vriddhi",
  "Dhruva",
  "Vyaghata",
  "Harshana",
  "Vajra",
  "Siddhi",
  "Vyatipata",
  "Variyan",
  "Parigha",
  "Shiva",
  "Siddha",
  "Sadhya",
  "Shubha",
  "Shukla",
  "Brahma",
  "Indra",
  "Vaidhriti",
];

export const YOGA_NE = [
  "विष्कुम्भ",
  "प्रीति",
  "आयुष्मान",
  "सौभाग्य",
  "शोभन",
  "अतिगण्ड",
  "सुकर्मा",
  "धृति",
  "शूल",
  "गण्ड",
  "वृद्धि",
  "ध्रुव",
  "व्याघात",
  "हर्षण",
  "वज्र",
  "सिद्धि",
  "व्यतिपात",
  "वरीयान",
  "परिघ",
  "शिव",
  "सिद्ध",
  "साध्य",
  "शुभ",
  "शुक्ल",
  "ब्रह्म",
  "इन्द्र",
  "वैधृति",
];

export const KARANA_MOVABLE = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];
export const KARANA_MOVABLE_NE = ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि"];

export const VARA_EN = ["Ravivar", "Somvar", "Mangalvar", "Budhavar", "Guruvar", "Shukravar", "Shanivar"];
export const VARA_NE = ["आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];
export const VARA_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

export const GRAHA_EN: Record<string, string> = {
  surya: "Sun",
  chandra: "Moon",
  mangal: "Mars",
  budha: "Mercury",
  guru: "Jupiter",
  shukra: "Venus",
  shani: "Saturn",
  rahu: "Rahu",
  ketu: "Ketu",
};

export const GRAHA_NE: Record<string, string> = {
  surya: "सूर्य",
  chandra: "चन्द्र",
  mangal: "मंगल",
  budha: "बुध",
  guru: "गुरु",
  shukra: "शुक्र",
  shani: "शनि",
  rahu: "राहु",
  ketu: "केतु",
};

/** Favourable transit houses counted from the natal Moon, from Jyotih Sara gochar results. */
export { JYOTIH_SARA_GOOD as GOCHAR_GOOD } from "./jyotih-sara-gochar";

export const MOON_FAVORABLE = [1, 3, 6, 7, 10, 11];
export const MOON_CAUTION = [2, 4, 5, 9, 12];

export function norm360(value: number): number {
  return ((value % 360) + 360) % 360;
}

export function rashiIndex(longitude: number): number {
  return Math.floor(norm360(longitude) / 30);
}

/** Index of an equal division of the circle, nudged onto an exact boundary. */
function circleIndex(longitude: number, parts: number): number {
  const index = Math.floor((norm360(longitude) * parts) / 360 + 1e-9);
  return Math.min(parts - 1, index);
}

export function nakshatraIndex(longitude: number): number {
  // Four padas make one nakshatra. Deriving the star from the 108-part
  // division keeps nakshatra, pada, and navamsha on the same boundary.
  return Math.floor(circleIndex(longitude, 108) / 4);
}

export function padaIndex(longitude: number): number {
  return circleIndex(longitude, 108) % 4;
}

export function navamshaIndex(longitude: number): number {
  return circleIndex(longitude, 108);
}

/** Fraction of the current nakshatra already crossed, using the same snapped index. */
export function nakshatraProgress(longitude: number): number {
  const lon = norm360(longitude);
  const nak = nakshatraIndex(lon);
  const start = (nak * 360) / 27;
  const progressed = (lon - start) / (360 / 27);
  if (progressed < 0) return 0;
  if (progressed > 1) return 1;
  return progressed;
}

export function namaksharForRashi(rashi: number, script: "en" | "ne" = "en"): string[] {
  const start = rashi * 30;
  const syllables: string[] = [];
  const table = script === "ne" ? PADA_SYLLABLES_NE : PADA_SYLLABLES;
  for (let pada = 0; pada < 108; pada += 1) {
    const lon = pada * (360 / 108) + 0.001;
    if (Math.floor(lon / 30) !== rashi) continue;
    const nak = nakshatraIndex(lon);
    const padaInNak = padaIndex(lon);
    syllables.push(table[nak][padaInNak]);
  }
  void start;
  return syllables;
}

export function namaksharInNepali(value: string): string {
  for (let rashi = 0; rashi < 12; rashi += 1) {
    if (namaksharForRashi(rashi).join(", ") === value) return namaksharForRashi(rashi, "ne").join(", ");
  }
  return value;
}

export function houseFrom(fromRashi: number, planetRashi: number): number {
  return ((planetRashi - fromRashi + 12) % 12) + 1;
}
