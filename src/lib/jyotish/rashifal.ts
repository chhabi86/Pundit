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
import {
  GRAHA_DAAN,
  isGocharFavorable,
  phalaPortion,
  practicalPhala,
  type GocharPlanet,
} from "./jyotih-sara-gochar";

export const RASHIFAL_ENGINE = "jyotih-sara-gochar-v3";

export type ComputedRashifal = {
  rashi: RashiId;
  body_en: string;
  body_ne: string;
  basis_en: string;
  basis_ne: string;
  namakshar: string;
  influence_en: string;
  influence_ne: string;
};

const ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"] as const;

const RASHI_COLOR = [
  { en: "red", ne: "रातो" },
  { en: "white", ne: "सेतो" },
  { en: "green", ne: "हरियो" },
  { en: "silver", ne: "चाँदी" },
  { en: "saffron", ne: "केसरी" },
  { en: "cream", ne: "क्रिम" },
  { en: "pink", ne: "गुलाबी" },
  { en: "maroon", ne: "मैरुन" },
  { en: "yellow", ne: "पहेंलो" },
  { en: "blue", ne: "नीलो" },
  { en: "grey", ne: "खरानी" },
  { en: "gold", ne: "सुनौलो" },
];

const PRIMARY_DAAN: GocharPlanet[] = ["chandra", "surya", "mangal", "budha", "shukra"];
const SLOW_DAAN: GocharPlanet[] = ["guru", "shani", "rahu", "ketu"];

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

function grahaName(id: string, lang: "en" | "ne") {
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

function chartBasis(positions: GrahaPosition[], lagna: number, lang: "en" | "ne") {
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
  if (lang === "ne") return `सूर्योदय लग्न ${lagnaName} ${(lagna % 30).toFixed(2)}°। ${rows.join("; ")}।`;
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

function dayLines(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const themes = activeThemes(positions, fromRashi);
  const lines: string[] = [];
  const ne = lang === "ne";

  if (themes.has("gain") && themes.has("loss")) {
    lines.push(ne ? "आज धन आउन सक्छ, तर खर्च वा नोक्सानीमा पनि ध्यान दिनुहोस्।" : "Money can come in today, but watch spending and possible loss.");
  } else if (themes.has("gain") && themes.has("workBad")) {
    lines.push(ne ? "आज धनको कुरा बन्न सक्छ, तर काममा हतार नगर्नुहोस्।" : "A money matter can work out today, but do not rush the work.");
  } else if (themes.has("gain")) {
    lines.push(ne ? "आज काम र धनको कुरा अघि बढ्न सक्छ।" : "Work and money matters can move forward today.");
  } else if (themes.has("loss") && themes.has("workBad")) {
    lines.push(ne ? "आज काममा बाधा आउन सक्छ, र खर्चमा पनि सावधानी चाहिन्छ।" : "Work may meet a delay today, and spending needs care.");
  } else if (themes.has("loss")) {
    lines.push(ne ? "आज खर्च र नोक्सानीमा सावधानी राख्नुहोस्।" : "Be careful with spending and possible loss today.");
  } else if (themes.has("workGood")) {
    lines.push(ne ? "आज काम सहज रूपमा अघि बढ्न सक्छ।" : "Work can move ahead more easily today.");
  } else if (themes.has("workBad")) {
    lines.push(ne ? "आज काममा बाधा आउन सक्छ, हतार नगर्नुहोस्।" : "Work may meet a delay today, so do not rush.");
  }

  if (themes.has("family") && themes.has("ease")) {
    lines.push(ne ? "घरपरिवार र मन दुवैमा सहजता रहन सक्छ।" : "Home and mood can both feel easier today.");
  } else if (themes.has("family")) {
    lines.push(ne ? "आज घरपरिवारबाट खुसी मिल्न सक्छ।" : "Joy may come through family today.");
  } else if (themes.has("ease") && themes.has("sorrow")) {
    lines.push(ne ? "मन केही सहज हुन सक्छ, तर चिन्ता पनि नजिक रहन सक्छ।" : "The mood may ease, though worry can still sit close.");
  } else if (themes.has("ease")) {
    lines.push(ne ? "आज मन र सम्बन्धमा सहजता रहन सक्छ।" : "Mood and relationships can feel easier today.");
  } else if (themes.has("sorrow")) {
    lines.push(ne ? "आज मन भारी हुन सक्छ, बोली नरम राख्नुहोस्।" : "The mood may feel heavy today, so keep speech gentle.");
  } else if (themes.has("opposition")) {
    lines.push(ne ? "आज विवाद वा विरोधबाट टाढा रहनुहोस्।" : "Stay clear of quarrels and opposition today.");
  }

  if (themes.has("health")) {
    lines.push(ne ? "आज स्वास्थ्य र शरीरमा सावधानी राख्नुहोस्।" : "Take care of health and the body today.");
  } else if (themes.has("opposition") && !lines.some((line) => line.includes(ne ? "विवाद" : "quarrel"))) {
    lines.push(ne ? "आज विवाद वा विरोधबाट टाढा रहनुहोस्।" : "Stay clear of quarrels and opposition today.");
  } else if (themes.has("caution")) {
    lines.push(ne ? "आज हतार र ठूलो निर्णयमा संयम राख्नुहोस्।" : "Stay measured with haste and big decisions today.");
  }

  if (lines.length === 0) {
    const fallback = ORDER.find((id) => isFull(positions, id));
    if (fallback) {
      const text = practicalPhala(fallback, houseOf(positions, fallback, fromRashi));
      lines.push(ne ? text.ne : text.en);
    }
  }
  return lines.slice(0, 3);
}

export function dailyDaanPlanet(positions: GrahaPosition[], fromRashi: number): GocharPlanet | null {
  const unfavorable = (id: GocharPlanet) => isFull(positions, id) && !isGocharFavorable(id, houseOf(positions, id, fromRashi));
  const primary = PRIMARY_DAAN.find(unfavorable);
  if (primary) return primary;
  const primaryInForce = PRIMARY_DAAN.some((id) => isFull(positions, id));
  if (primaryInForce) return null;
  return SLOW_DAAN.find(unfavorable) ?? null;
}

function remedyLine(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const id = dailyDaanPlanet(positions, fromRashi);
  if (!id) return "";
  const items = lang === "ne" ? GRAHA_DAAN[id].ne : GRAHA_DAAN[id].en;
  if (lang === "ne") return `आज ${items} दान गर्नुहोस्।`;
  const parts = items.split(", ");
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}` : items;
  return `Today, offer ${list} as daan.`;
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
      remedyLine(positions, index, "en"),
      `Lucky colour ${color.en}, lucky number ${lucky}. These two are not from Jyotih Sara.`,
    ]
      .filter(Boolean)
      .join(" ");

    const bodyNe = [
      ...dayLines(positions, index, "ne"),
      moonFull && moonHouse === 8 ? "आज चन्द्राष्टम छ, यात्रा र नयाँ कबुल कम राख्नुहोस्।" : "",
      remedyLine(positions, index, "ne"),
      `शुभ रङ ${color.ne}, शुभ अङ्क ${lucky}। यी दुई ज्योतिःसारःका होइनन्।`,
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
      `${place.cityNe} सूर्योदय ${panchang.sunriseNpt} स्थानीय समय। लाहिरी अयनांश ${panchang.ayanamsa.toFixed(4)}°।`,
      chartBasis(positions, lagna, "ne"),
      `नामाक्षर: ${syllables}।`,
      "देखिने पाठमा ज्योतिःसारःका ती फल मात्र छन् जुन ग्रहको राशिभित्रको स्थानअनुसार पूर्ण छन्।",
    ].join(" ");

    return {
      rashi: rashi.id,
      body_en: bodyEn,
      body_ne: bodyNe,
      basis_en: basisEn,
      basis_ne: basisNe,
      namakshar: syllables,
      influence_en: "",
      influence_ne: "",
    };
  });

  return { panchang, entries, positions };
}
