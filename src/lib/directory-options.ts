export const RITUAL_OPTIONS = [
  ["bratabandha", "Bratabandha", "ब्रतबन्ध"],
  ["bibaha", "Bibaha", "विवाह"],
  ["nwaran", "Nwaran", "न्वारन"],
  ["pasni", "Pasni / Annaprashan", "पास्नी / अन्नप्राशन"],
  ["chudakarma", "Chudakarma", "चूडाकर्म"],
  ["griha-pravesh", "Griha Pravesh", "गृहप्रवेश"],
  ["satyanarayan", "Satyanarayan Puja", "सत्यनारायण पूजा"],
  ["rudri", "Rudri / Rudrabhishek", "रुद्री / रुद्राभिषेक"],
  ["shraddha", "Shraddha", "श्राद्ध"],
  ["ekadashi", "Ekadashi / Barkhi", "एकादशी / बर्खी"],
  ["saptaha", "Saptaha / Bhagwat Katha", "सप्ताह / भागवत कथा"],
  ["graha-shanti", "Graha Shanti", "ग्रह शान्ति"],
  ["vastu", "Vastu puja", "वास्तु पूजा"],
  ["laxmi", "Laxmi puja", "लक्ष्मी पूजा"],
  ["durga", "Durga / Chandi path", "दुर्गा / चण्डी पाठ"],
  ["mahamrityunjaya", "Mahamrityunjaya jap", "महामृत्युञ्जय जप"],
  ["swasthani", "Swasthani path", "स्वस्थानी पाठ"],
] as const;

export const SERVICE_OPTIONS = [
  ["kundli", "Kundli / Cheena making", "कुण्डली / चिना"],
  ["milan", "Kundli Milan", "कुण्डली मिलान"],
  ["muhurta", "Muhurta / Sait", "मुहूर्त / साइत"],
  ["prashna", "Prashna", "प्रश्न"],
  ["graha-shanti", "Graha shanti advice", "ग्रह शान्ति सल्लाह"],
  ["vastu", "Vastu", "वास्तु"],
  ["palmistry", "Palmistry", "हस्तरेखा"],
] as const;

const HINDI_LABELS: Record<string, string> = {
  bratabandha: "व्रतबंध",
  bibaha: "विवाह",
  nwaran: "नामकरण",
  pasni: "अन्नप्राशन",
  chudakarma: "चूड़ाकर्म",
  "griha-pravesh": "गृह प्रवेश",
  satyanarayan: "सत्यनारायण पूजा",
  rudri: "रुद्री / रुद्राभिषेक",
  shraddha: "श्राद्ध",
  ekadashi: "एकादशी",
  saptaha: "सप्ताह / भागवत कथा",
  "graha-shanti": "ग्रह शांति",
  vastu: "वास्तु",
  laxmi: "लक्ष्मी पूजा",
  durga: "दुर्गा / चंडी पाठ",
  mahamrityunjaya: "महामृत्युंजय जप",
  swasthani: "स्वस्थानी पाठ",
  kundli: "कुंडली / चीना",
  milan: "कुंडली मिलान",
  muhurta: "मुहूर्त / साइत",
  prashna: "प्रश्न",
  palmistry: "हस्तरेखा",
};

export function labelFor(options: readonly (readonly [string, string, string])[], key: string, lang: "en" | "ne" | "hi") {
  const found = options.find((item) => item[0] === key);
  if (!found) return key;
  if (lang === "hi") return HINDI_LABELS[key] ?? found[2];
  return lang === "ne" ? found[2] : found[1];
}
