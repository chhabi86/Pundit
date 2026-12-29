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

export function labelFor(options: readonly (readonly [string, string, string])[], key: string, lang: "en" | "ne") {
  const found = options.find((item) => item[0] === key);
  if (!found) return key;
  return lang === "ne" ? found[2] : found[1];
}
