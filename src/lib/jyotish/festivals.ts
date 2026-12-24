/**
 * Festivals, vratas, and parvas for one Vedic day.
 *
 * The day is the tithi current at local sunrise, named with the same Purnimanta
 * lunar month shown on the patro. Ekadashi names follow the usual month-and-paksha
 * list, including Saphala Ekadashi in Pausha Krishna and Putrada Ekadashi in
 * Pausha Shukla. Solar sankranti is the day the Sun enters the next sidereal rashi
 * before the following sunrise.
 */

export type FestivalDay = {
  en: string[];
  ne: string[];
  badgeEn: string;
  badgeNe: string;
};

const EKADASHI: Record<string, { shukla: [string, string]; krishna: [string, string] }> = {
  Chaitra: { shukla: ["Kamada Ekadashi", "कामदा एकादशी"], krishna: ["Papmochani Ekadashi", "पापमोचनी एकादशी"] },
  Vaishakha: { shukla: ["Mohini Ekadashi", "मोहिनी एकादशी"], krishna: ["Varuthini Ekadashi", "वरुथिनी एकादशी"] },
  Jyeshtha: { shukla: ["Nirjala Ekadashi", "निर्जला एकादशी"], krishna: ["Apara Ekadashi", "अपरा एकादशी"] },
  Ashadha: { shukla: ["Devshayani Ekadashi", "देवशयनी एकादशी"], krishna: ["Yogini Ekadashi", "योगिनी एकादशी"] },
  Shravana: { shukla: ["Shravana Putrada Ekadashi", "श्रावण पुत्रदा एकादशी"], krishna: ["Kamika Ekadashi", "कामिका एकादशी"] },
  Bhadrapada: { shukla: ["Parivartini Ekadashi", "परिवर्तिनी एकादशी"], krishna: ["Aja Ekadashi", "अजा एकादशी"] },
  Ashwin: { shukla: ["Papankusha Ekadashi", "पापांकुशा एकादशी"], krishna: ["Indira Ekadashi", "इन्दिरा एकादशी"] },
  Kartik: { shukla: ["Prabodhini Ekadashi", "प्रबोधिनी एकादशी"], krishna: ["Rama Ekadashi", "रमा एकादशी"] },
  Margashirsha: { shukla: ["Mokshada Ekadashi", "मोक्षदा एकादशी"], krishna: ["Utpanna Ekadashi", "उत्पन्ना एकादशी"] },
  Pausha: { shukla: ["Pausha Putrada Ekadashi", "पौष पुत्रदा एकादशी"], krishna: ["Saphala Ekadashi", "सफला एकादशी"] },
  Magha: { shukla: ["Jaya Ekadashi", "जया एकादशी"], krishna: ["Shattila Ekadashi", "षट्तिला एकादशी"] },
  Phalguna: { shukla: ["Amalaki Ekadashi", "आमलकी एकादशी"], krishna: ["Vijaya Ekadashi", "विजया एकादशी"] },
};

const SANKRANTI: [string, string][] = [
  ["Mesh Sankranti", "मेष संक्रान्ति"],
  ["Vrishabh Sankranti", "वृष संक्रान्ति"],
  ["Mithun Sankranti", "मिथुन संक्रान्ति"],
  ["Saune Sankranti", "साउने संक्रान्ति"],
  ["Simha Sankranti", "सिंह संक्रान्ति"],
  ["Kanya Sankranti", "कन्या संक्रान्ति"],
  ["Tula Sankranti", "तुला संक्रान्ति"],
  ["Vrishchik Sankranti", "वृश्चिक संक्रान्ति"],
  ["Dhanu Sankranti", "धनु संक्रान्ति"],
  ["Maghe Sankranti", "माघे संक्रान्ति"],
  ["Kumbha Sankranti", "कुम्भ संक्रान्ति"],
  ["Meen Sankranti", "मीन संक्रान्ति"],
];

function add(day: FestivalDay, en: string, ne: string) {
  if (day.en.includes(en)) return;
  day.en.push(en);
  day.ne.push(ne);
}

export function festivalsForDay(input: {
  day: string;
  tithi: number;
  lunarMonthEn: string;
  varaIndex: number;
  sunRashiNow: number;
  sunRashiNext: number;
  bsMonth: number;
  bsDay: number;
  tithiShortEn: string;
  tithiShortNe: string;
}): FestivalDay {
  const result: FestivalDay = { en: [], ne: [], badgeEn: input.tithiShortEn, badgeNe: input.tithiShortNe };
  const month = input.lunarMonthEn;
  const tithi = input.tithi;
  const shukla = tithi < 15;

  if (tithi === 3) add(result, "Vinayaka Chaturthi", "विनायक चतुर्थी");
  if (tithi === 18) add(result, "Sankashti Chaturthi", "संकष्टी चतुर्थी");
  if (tithi === 7 || tithi === 22) add(result, shukla ? "Shukla Ashtami" : "Krishna Ashtami", shukla ? "शुक्ल अष्टमी" : "कृष्ण अष्टमी");
  if (tithi === 10 || tithi === 25) {
    const named = EKADASHI[month];
    const label = named ? (shukla ? named.shukla : named.krishna) : (["Ekadashi", "एकादशी"] as [string, string]);
    add(result, `${label[0]} Vrata`, `${label[1]} व्रत`);
    result.badgeEn = "Ekadashi";
    result.badgeNe = "एकादशी";
  }
  if (tithi === 12 || tithi === 27) {
    add(result, input.varaIndex === 1 ? "Som Pradosh Vrata" : "Pradosh Vrata", input.varaIndex === 1 ? "सोम प्रदोष व्रत" : "प्रदोष व्रत");
  }
  if (tithi === 28) add(result, "Masik Shivaratri", "मासिक शिवरात्रि");
  if (tithi === 14) {
    add(result, "Purnima", "पूर्णिमा");
    result.badgeEn = "Purnima";
    result.badgeNe = "पूर्णिमा";
  }
  if (tithi === 29) {
    add(result, "Amavasya", "औंसी");
    result.badgeEn = "Aunsi";
    result.badgeNe = "औंसी";
  }

  if (month === "Chaitra" && tithi === 8) add(result, "Ram Navami", "राम नवमी");
  if (month === "Vaishakha" && tithi === 2) add(result, "Akshaya Tritiya", "अक्षय तृतीया");
  if (month === "Vaishakha" && tithi === 14) {
    add(result, "Buddha Jayanti", "बुद्ध जयन्ती");
    add(result, "Ubhauli Parva", "उभौली पर्व");
  }
  if (month === "Vaishakha" && tithi === 29) add(result, "Mata Tirtha Aunsi", "मातातीर्थ औंसी");
  if (month === "Ashadha" && tithi === 14) add(result, "Guru Purnima", "गुरु पूर्णिमा");
  if (month === "Shravana" && tithi === 4) add(result, "Nag Panchami", "नाग पञ्चमी");
  if (month === "Shravana" && tithi === 14) {
    add(result, "Janai Purnima", "जनै पूर्णिमा");
    add(result, "Raksha Bandhan", "रक्षा बन्धन");
  }
  if (month === "Bhadrapada" && tithi === 15) add(result, "Gai Jatra", "गाईजात्रा");
  if (month === "Bhadrapada" && tithi === 22) add(result, "Krishna Janmashtami", "कृष्ण जन्माष्टमी");
  if (month === "Bhadrapada" && tithi === 2) add(result, "Haritalika Teej", "हरितालिका तीज");
  if (month === "Bhadrapada" && tithi === 4) add(result, "Rishi Panchami", "ऋषि पञ्चमी");
  if (month === "Bhadrapada" && tithi === 29) add(result, "Kushe Aunsi", "कुशे औंसी");
  if (month === "Ashwin" && tithi === 0) add(result, "Ghatasthapana", "घटस्थापना");
  if (month === "Ashwin" && tithi === 6) add(result, "Fulpati", "फूलपाती");
  if (month === "Ashwin" && tithi === 7) add(result, "Maha Ashtami", "महाअष्टमी");
  if (month === "Ashwin" && tithi === 8) add(result, "Maha Navami", "महानवमी");
  if (month === "Ashwin" && tithi === 9) add(result, "Vijaya Dashami", "विजया दशमी");
  if (month === "Ashwin" && tithi >= 0 && tithi <= 9) add(result, "Dashain", "दशैं");
  if (month === "Ashwin" && tithi === 14) add(result, "Kojagrat Purnima", "कोजाग्रत पूर्णिमा");
  if (month === "Kartik" && tithi === 27) add(result, "Kaag Tihar", "काग तिहार");
  if (month === "Kartik" && tithi === 28) add(result, "Kukur Tihar", "कुकुर तिहार");
  if (month === "Kartik" && tithi === 29) add(result, "Laxmi Puja", "लक्ष्मी पूजा");
  if (month === "Kartik" && tithi === 0) {
    add(result, "Govardhan Puja", "गोवर्धन पूजा");
    add(result, "Mha Puja", "म्ह पूजा");
    add(result, "Nepal Sambat New Year", "नेपाल संवत् नयाँ वर्ष");
  }
  if (month === "Kartik" && tithi === 1) add(result, "Bhai Tika", "भाइटीका");
  if (month === "Kartik" && (tithi >= 27 || tithi <= 1)) add(result, "Tihar", "तिहार");
  if (month === "Kartik" && tithi === 5) add(result, "Chhath", "छठ");
  if (month === "Margashirsha" && tithi === 4) add(result, "Vivaha Panchami", "विवाह पञ्चमी");
  if (month === "Margashirsha" && tithi === 10) add(result, "Gita Jayanti", "गीता जयन्ती");
  if (month === "Margashirsha" && tithi === 14) {
    add(result, "Yomari Punhi", "यःमरि पुन्हि");
    add(result, "Udhauli Parva", "उधौली पर्व");
    add(result, "Dhanya Purnima", "धान्य पूर्णिमा");
    add(result, "Jyapu Diwas", "ज्यापु दिवस");
  }
  if (month === "Magha" && tithi === 4) add(result, "Basanta Panchami", "वसन्त पञ्चमी");
  if (month === "Phalguna" && tithi === 28) add(result, "Maha Shivaratri", "महाशिवरात्रि");
  if (month === "Phalguna" && tithi === 14) add(result, "Holi", "होली");

  if (input.sunRashiNow !== input.sunRashiNext) {
    const sankranti = SANKRANTI[input.sunRashiNext];
    if (sankranti) add(result, sankranti[0], sankranti[1]);
  }
  if (input.bsMonth === 1 && input.bsDay === 1) add(result, "Nepali New Year", "नयाँ वर्ष");
  if (input.bsMonth === 10 && input.bsDay === 1) add(result, "Maghe Sankranti", "माघे संक्रान्ति");
  if (input.day.slice(5) === "12-25") add(result, "Christmas", "क्रिसमस");
  if (input.day.slice(5) === "01-01") add(result, "New Year’s Day", "नयाँ वर्षको दिन");

  const badge = shortBadge(result.en);
  if (badge) {
    result.badgeEn = badge[0];
    result.badgeNe = badge[1];
  }
  return result;
}

function shortBadge(names: string[]): [string, string] | null {
  const rules: [RegExp, string, string][] = [
    [/Ekadashi/, "Ekadashi", "एकादशी"],
    [/Yomari|Janai Purnima|Guru Purnima|Purnima/, "Purnima", "पूर्णिमा"],
    [/Aunsi|Amavasya|Laxmi Puja/, "Aunsi", "औंसी"],
    [/Janmashtami/, "Janmashtami", "जन्माष्टमी"],
    [/Teej/, "Teej", "तीज"],
    [/Shivaratri/, "Shivaratri", "शिवरात्रि"],
    [/Dashain/, "Dashain", "दशैं"],
    [/Tihar|Bhai Tika|Mha Puja|Govardhan/, "Tihar", "तिहार"],
    [/Sankranti/, "Sankranti", "संक्रान्ति"],
    [/Holi/, "Holi", "होली"],
    [/Chhath/, "Chhath", "छठ"],
    [/New Year/, "New Year", "नयाँ वर्ष"],
  ];
  for (const [pattern, en, ne] of rules) {
    if (names.some((name) => pattern.test(name))) return [en, ne];
  }
  return null;
}
