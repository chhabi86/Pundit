import { RASHIS, type RashiId } from "../rashis";
import {
  GRAHA_EN,
  GRAHA_NE,
  NAKSHATRAS,
  houseFrom,
  nakshatraIndex,
  namaksharForRashi,
} from "./constants";
import type { Place } from "../places";
import { grahaPositions, lagnaSidereal, sunriseAt, type GrahaPosition } from "./ephemeris";
import { panchangForDay, type Panchang } from "./panchang";
import { phalaPortion, practicalPhala, type GocharPlanet } from "./jyotih-sara-gochar";
import { neDigits } from "./sambat";

export const RASHIFAL_ENGINE = "jyotih-sara-gochar-v7";

export type ComputedRashifal = {
  rashi: RashiId;
  body_en: string;
  body_ne: string;
  body_hi: string;
  basis_en: string;
  basis_ne: string;
  namakshar: string;
  influence_en: string;
  influence_ne: string;
};

const ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"] as const;

export const RASHI_COLOR = [
  { en: "red", ne: "रातो", hi: "लाल" },
  { en: "white", ne: "सेतो", hi: "सफेद" },
  { en: "green", ne: "हरियो", hi: "हरा" },
  { en: "silver", ne: "चाँदी", hi: "चाँदी" },
  { en: "saffron", ne: "केसरी", hi: "केसरिया" },
  { en: "cream", ne: "क्रिम", hi: "क्रीम" },
  { en: "pink", ne: "गुलाबी", hi: "गुलाबी" },
  { en: "maroon", ne: "मैरुन", hi: "मैरून" },
  { en: "yellow", ne: "पहेंलो", hi: "पीला" },
  { en: "blue", ne: "नीलो", hi: "नीला" },
  { en: "grey", ne: "खरानी", hi: "स्लेटी" },
  { en: "gold", ne: "सुनौलो", hi: "सुनहरा" },
];

type Theme =
  | "gain"
  | "loss"
  | "opposition"
  | "ease"
  | "sorrow"
  | "health"
  | "workGood"
  | "workBad"
  | "family"
  | "caution";

const THEME: Record<GocharPlanet, Theme[]> = {
  surya: ["caution", "caution", "gain", "gain", "sorrow", "workGood", "caution", "health", "sorrow", "workGood", "gain", "loss"],
  chandra: ["ease", "loss", "gain", "health", "workBad", "gain", "gain", "health", "caution", "ease", "gain", "sorrow"],
  mangal: ["opposition", "loss", "gain", "workGood", "loss", "loss", "health", "health", "sorrow", "gain", "gain", "loss"],
  budha: ["workBad", "gain", "opposition", "gain", "health", "ease", "sorrow", "gain", "sorrow", "workGood", "gain", "loss"],
  guru: ["caution", "gain", "health", "opposition", "ease", "sorrow", "ease", "health", "ease", "sorrow", "gain", "health"],
  shukra: ["ease", "gain", "ease", "gain", "family", "opposition", "sorrow", "gain", "gain", "health", "gain", "gain"],
  shani: ["caution", "sorrow", "opposition", "ease", "family", "ease", "caution", "health", "ease", "loss", "gain", "caution"],
  rahu: ["loss", "loss", "gain", "opposition", "sorrow", "gain", "health", "caution", "opposition", "ease", "ease", "loss"],
  ketu: ["loss", "loss", "gain", "opposition", "sorrow", "gain", "health", "caution", "opposition", "ease", "ease", "loss"],
};

function grahaName(id: string, lang: "en" | "ne" | "hi") {
  return lang === "ne" ? GRAHA_NE[id] : GRAHA_EN[id];
}

function grahaOf(positions: GrahaPosition[], id: string) {
  const graha = positions.find((item) => item.id === id);
  if (!graha) throw new Error(`Missing ${id}`);
  return graha;
}

function houseOf(positions: GrahaPosition[], id: string, fromRashi: number) {
  return houseFrom(fromRashi, grahaOf(positions, id).rashi);
}

function isFull(positions: GrahaPosition[], id: GocharPlanet) {
  return phalaPortion(id, grahaOf(positions, id).degree).active;
}

function chartBasis(positions: GrahaPosition[], lagna: number, lang: "en" | "ne" | "hi") {
  const lagnaRashi = RASHIS[Math.floor(lagna / 30)];
  const lagnaName = lang === "ne" ? lagnaRashi.ne : lagnaRashi.roman;
  const rows = ORDER.map((id) => {
    const graha = grahaOf(positions, id);
    const rashi = RASHIS[graha.rashi];
    const nak = NAKSHATRAS[nakshatraIndex(graha.sidereal)];
    const retro = graha.retrograde ? (lang === "ne" ? " वक्री" : " retrograde") : "";
    const rashiName = lang === "ne" ? rashi.ne : rashi.roman;
    const nakName = lang === "ne" ? nak.ne : nak.en;
    return `${grahaName(id, lang)} ${rashiName} ${graha.degree.toFixed(2)}° ${nakName}${retro}`;
  });
  if (lang === "ne") return `सूर्योदय लग्न ${lagnaName} ${(lagna % 30).toFixed(2).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}°। ${rows.join("; ").replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}।`;
  return `Sunrise lagna ${lagnaName} ${(lagna % 30).toFixed(2)}°. ${rows.join("; ")}.`;
}

function activeThemes(positions: GrahaPosition[], fromRashi: number) {
  const themes = new Set<Theme>();
  for (const id of ORDER) {
    if (!isFull(positions, id)) continue;
    const house = houseOf(positions, id, fromRashi);
    themes.add(THEME[id][house - 1] ?? "caution");
  }
  return themes;
}

function dayLines(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne" | "hi") {
  const themes = activeThemes(positions, fromRashi);
  const lines: string[] = [];
  const ne = lang === "ne";
  const hi = lang === "hi";
  const say = (nepali: string, english: string, hindi: string) => (hi ? hindi : ne ? nepali : english);

  if (themes.has("gain") && themes.has("loss")) {
    lines.push(say("आज धन आउन सक्छ, तर खर्च वा नोक्सानीमा पनि ध्यान दिनुहोस्।", "Money can come in today, but watch spending and possible loss.", "आज धन आ सकता है, पर खर्च और संभावित हानि पर भी ध्यान रखें।"));
  } else if (themes.has("gain") && themes.has("workBad")) {
    lines.push(say("आज धनको कुरा बन्न सक्छ, तर काममा हतार नगर्नुहोस्।", "A money matter can work out today, but do not rush the work.", "आज धन का काम बन सकता है, पर काम में जल्दबाज़ी न करें।"));
  } else if (themes.has("gain")) {
    lines.push(say("आज काम र धनको कुरा अघि बढ्न सक्छ।", "Work and money matters can move forward today.", "आज काम और धन की बात आगे बढ़ सकती है।"));
  } else if (themes.has("loss") && themes.has("workBad")) {
    lines.push(say("आज काममा बाधा आउन सक्छ, र खर्चमा पनि सावधानी चाहिन्छ।", "Work may meet a delay today, and spending needs care.", "आज काम में रुकावट आ सकती है, और खर्च में सावधानी चाहिए।"));
  } else if (themes.has("loss")) {
    lines.push(say("आज खर्च र नोक्सानीमा सावधानी राख्नुहोस्।", "Be careful with spending and possible loss today.", "आज खर्च और हानि में सावधानी रखें।"));
  } else if (themes.has("workGood")) {
    lines.push(say("आज काम सहज रूपमा अघि बढ्न सक्छ।", "Work can move ahead more easily today.", "आज काम आसानी से आगे बढ़ सकता है।"));
  } else if (themes.has("workBad")) {
    lines.push(say("आज काममा बाधा आउन सक्छ, हतार नगर्नुहोस्।", "Work may meet a delay today, so do not rush.", "आज काम में रुकावट आ सकती है, जल्दबाज़ी न करें।"));
  }

  if (themes.has("family") && themes.has("ease")) {
    lines.push(say("घरपरिवार र मन दुवैमा सहजता रहन सक्छ।", "Home and mood can both feel easier today.", "घर और मन दोनों में सहजता रह सकती है।"));
  } else if (themes.has("family")) {
    lines.push(say("आज घरपरिवारबाट खुसी मिल्न सक्छ।", "Joy may come through family today.", "आज परिवार से खुशी मिल सकती है।"));
  } else if (themes.has("ease") && themes.has("sorrow")) {
    lines.push(say("मन केही सहज हुन सक्छ, तर चिन्ता पनि नजिक रहन सक्छ।", "The mood may ease, though worry can still sit close.", "मन कुछ हल्का हो सकता है, पर चिंता भी पास रह सकती है।"));
  } else if (themes.has("ease")) {
    lines.push(say("आज मन र सम्बन्धमा सहजता रहन सक्छ।", "Mood and relationships can feel easier today.", "आज मन और संबंधों में सहजता रह सकती है।"));
  } else if (themes.has("sorrow")) {
    lines.push(say("आज मन भारी हुन सक्छ, बोली नरम राख्नुहोस्।", "The mood may feel heavy today, so keep speech gentle.", "आज मन भारी हो सकता है, वाणी नरम रखें।"));
  } else if (themes.has("opposition")) {
    lines.push(say("आज विवाद वा विरोधबाट टाढा रहनुहोस्।", "Stay clear of quarrels and opposition today.", "आज विवाद और विरोध से दूर रहें।"));
  }

  if (themes.has("health")) {
    lines.push(say("आज स्वास्थ्य र शरीरमा सावधानी राख्नुहोस्।", "Take care of health and the body today.", "आज स्वास्थ्य और शरीर का ध्यान रखें।"));
  } else if (themes.has("opposition") && !lines.some((line) => line.includes(hi ? "विवाद" : ne ? "विवाद" : "quarrel"))) {
    lines.push(say("आज विवाद वा विरोधबाट टाढा रहनुहोस्।", "Stay clear of quarrels and opposition today.", "आज विवाद और विरोध से दूर रहें।"));
  } else if (themes.has("caution")) {
    lines.push(say("आज हतार र ठूलो निर्णयमा संयम राख्नुहोस्।", "Stay measured with haste and big decisions today.", "आज जल्दबाज़ी और बड़े निर्णय में संयम रखें।"));
  }

  if (lines.length === 0) {
    const fallback = ORDER.find((id) => isFull(positions, id));
    if (fallback) {
      const text = practicalPhala(fallback, houseOf(positions, fallback, fromRashi));
      lines.push(hi ? text.ne.replace(/आज/g, "आज") : ne ? text.ne : text.en);
    }
  }
  return lines.slice(0, 3);
}

export function computeDayRashifal(
  day: string,
  place: Place,
): {
  panchang: Panchang;
  entries: ComputedRashifal[];
  positions: GrahaPosition[];
} {
  const sunrise = sunriseAt(place, day);
  const positions = grahaPositions(sunrise);
  const moon = grahaOf(positions, "chandra");
  const lagna = lagnaSidereal(sunrise, place.latitude, place.longitude);
  const panchang = panchangForDay(day, place);
  const moonNak = nakshatraIndex(moon.sidereal);

  const entries = RASHIS.map((rashi, index) => {
    const lucky = ((moonNak + index) % 9) + 1;
    const color = RASHI_COLOR[index] ?? RASHI_COLOR[0];
    const syllables = namaksharForRashi(index).join(", ");
    const moonHouse = houseOf(positions, "chandra", index);
    const moonFull = isFull(positions, "chandra");

    const bodyEn = [
      ...dayLines(positions, index, "en"),
      moonFull && moonHouse === 8 ? "This is Chandrashtama, so keep travel and new commitments light." : "",
      `Lucky colour ${color.en}, lucky number ${lucky}.`,
    ]
      .filter(Boolean)
      .join(" ");

    const bodyNe = [
      ...dayLines(positions, index, "ne"),
      moonFull && moonHouse === 8 ? "आज चन्द्राष्टम छ, यात्रा र नयाँ कबुल कम राख्नुहोस्।" : "",
      `शुभ रङ ${color.ne}, शुभ अङ्क ${String(lucky).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}।`,
    ]
      .filter(Boolean)
      .join(" ");

    const bodyHi = [
      ...dayLines(positions, index, "hi"),
      moonFull && moonHouse === 8 ? "आज चंद्राष्टम है, यात्रा और नई प्रतिबद्धता हल्की रखें।" : "",
      `शुभ रंग ${color.hi ?? color.ne}, शुभ अंक ${String(lucky).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}।`,
    ]
      .filter(Boolean)
      .join(" ");

    const basisEn = [
      `Sunrise ${place.city} ${panchang.sunriseNpt} ${place.timeZone}. Lahiri ayanamsa ${panchang.ayanamsa.toFixed(4)}°.`,
      chartBasis(positions, lagna, "en"),
      `Namakshar: ${syllables}.`,
      "The visible reading uses only Jyotih Sara results that are full for the planet's place in the sign.",
    ].join(" ");
    const basisNe = [
      `${place.cityNe} सूर्योदय ${neDigits(panchang.sunriseNpt)} स्थानीय समय। लाहिरी अयनांश ${neDigits(panchang.ayanamsa.toFixed(4))}°।`,
      chartBasis(positions, lagna, "ne"),
      `नामाक्षर: ${syllables}।`,
      "देखिने पाठमा ज्योतिःसारःका ती फल मात्र छन् जुन ग्रहको राशिभित्रको स्थानअनुसार पूर्ण छन्।",
    ].join(" ");

    return {
      rashi: rashi.id,
      body_en: bodyEn,
      body_ne: bodyNe,
      body_hi: bodyHi,
      basis_en: basisEn,
      basis_ne: basisNe,
      namakshar: syllables,
      influence_en: "",
      influence_ne: "",
    };
  });

  return { panchang, entries, positions };
}
