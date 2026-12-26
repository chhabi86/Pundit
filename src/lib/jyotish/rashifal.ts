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
  gocharPhala,
  isGocharFavorable,
  partName,
  phalaPortion,
  type GocharPlanet,
} from "./jyotih-sara-gochar";

export const RASHIFAL_ENGINE = "jyotih-sara-gochar-v1";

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

const WEEKDAY_COLOR = [
  { en: "white", ne: "सेतो" },
  { en: "red", ne: "रातो" },
  { en: "green", ne: "हरियो" },
  { en: "yellow", ne: "पहेंलो" },
  { en: "white", ne: "सेतो" },
  { en: "blue", ne: "नीलो" },
  { en: "saffron", ne: "केसरी" },
];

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

function influenceLine(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const bits = ORDER.map((id) => {
    const graha = grahaOf(positions, id);
    const house = houseFrom(fromRashi, graha.rashi);
    const phala = gocharPhala(id, house);
    const word = lang === "ne" ? phala.ne : phala.en;
    return `${grahaName(id, lang)} ${house} ${word}`;
  });
  if (lang === "ne") return `ज्योतिःसारः गोचर: ${bits.join("; ")}।`;
  return `Jyotih Sara gochar: ${bits.join("; ")}.`;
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

function planetLine(
  id: GocharPlanet,
  positions: GrahaPosition[],
  fromRashi: number,
  lang: "en" | "ne",
) {
  const graha = grahaOf(positions, id);
  const house = houseFrom(fromRashi, graha.rashi);
  const phala = gocharPhala(id, house);
  const portion = phalaPortion(id, graha.degree);
  const name = grahaName(id, lang);
  const chart = phala.differs
    ? lang === "ne"
      ? ` पाठ श्लोकअनुसार छ। गोचरचक्रम्मा भने ${phala.chartNe} छ।`
      : ` The reading follows the verse. The gochar chart instead gives ${phala.chartEn}.`
    : "";
  const ruleEn =
    id === "budha"
      ? "Mercury gives its result throughout the sign"
      : id === "rahu" || id === "ketu"
        ? "Verse 22 does not assign Rahu or Ketu a portion of the sign"
        : `${name} gives its result in the ${id === "surya" || id === "mangal" ? "first" : "last"} third of the sign`;
  const timing = portion.active
    ? lang === "ne"
      ? `${portion.ruleNe}। अहिले ${graha.degree.toFixed(2)}°, राशिको ${partName(portion.part, "ne")}।`
      : `${ruleEn}. Now at ${graha.degree.toFixed(2)}°, ${partName(portion.part, "en")} of the sign.`
    : lang === "ne"
      ? `${portion.ruleNe}। अहिले ${graha.degree.toFixed(2)}°, राशिको ${partName(portion.part, "ne")}, त्यसैले मुख्य फल अझै पूर्ण छैन।`
      : `${ruleEn}. Now at ${graha.degree.toFixed(2)}°, ${partName(portion.part, "en")} of the sign, so the main result is not yet at full strength.`;
  if (lang === "ne") return `${name} भाव ${house}: ${phala.ne}।${chart} ${timing}`;
  return `${name} in house ${house}: ${phala.en}.${chart} ${timing}`;
}

function remedyLine(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const needy = ORDER.filter((id) => {
    const graha = grahaOf(positions, id);
    const house = houseFrom(fromRashi, graha.rashi);
    if (isGocharFavorable(id, house)) return false;
    const portion = phalaPortion(id, graha.degree);
    return id === "chandra" || portion.active;
  });
  if (needy.length === 0) {
    return lang === "ne"
      ? "आज यस राशिबाट चन्द्र र मुख्य ग्रहका गोचर अनुकूल छन्। ज्योतिःसारःको दान यस दिन आवश्यक देखिँदैन।"
      : "The Moon and the stronger transits from this rashi are favourable today. Jyotih Sara does not call for a daan on this day.";
  }
  const bits = needy.map((id) => {
    const daan = GRAHA_DAAN[id];
    return lang === "ne" ? `${grahaName(id, "ne")}: ${daan.ne}` : `${grahaName(id, "en")}: ${daan.en}`;
  });
  if (lang === "ne") {
    return `प्रतिकूल गोचरका लागि ज्योतिःसारः, नवग्रहदानचक्रम्: ${bits.join("; ")}। चन्द्रको प्रतिकूल भाव सधैं लेखिन्छ। अरू ग्रहको दान त्यतिबेला लेखिन्छ जब ग्रह राशिको त्यस अंशमा हुन्छ जहाँ पुस्तकले मुख्य फल दिन्छ भन्छ।`;
  }
  return `Jyotih Sara Navagraha Daan Chakra for the unfavourable transits: ${bits.join("; ")}. The Moon is listed whenever its house is unfavourable. Other planets are listed only while they are in the part of the sign where Jyotih Sara says they give their main result.`;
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
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  const color = WEEKDAY_COLOR[weekday] ?? WEEKDAY_COLOR[0];
  const moonNak = nakshatraIndex(moon.sidereal);

  const entries = RASHIS.map((rashi, index) => {
    const moonHouse = houseOf(positions, "chandra", index);
    const lucky = ((moonNak + index) % 9) + 1;
    const syllables = namaksharForRashi(index).join(", ");
    const influenceEn = influenceLine(positions, index, "en");
    const influenceNe = influenceLine(positions, index, "ne");
    const moonPhala = gocharPhala("chandra", moonHouse);

    const bodyEn = [
      `This reading follows Jyotih Sara gochar counted from ${rashi.roman}. The Moon is at ${moon.degree.toFixed(2)}° ${RASHIS[moon.rashi].roman}, ${NAKSHATRAS[moonNak].en}, house ${moonHouse}: ${moonPhala.en}.`,
      moonHouse === 8 ? "The Moon in the 8th is Chandrashtama, and Jyotih Sara gives illness for that house." : "",
      ...ORDER.map((id) => planetLine(id, positions, index, "en")),
      remedyLine(positions, index, "en"),
      `Site helper, not from Jyotih Sara: lucky colour ${color.en}, lucky number ${lucky}.`,
    ]
      .filter(Boolean)
      .join("\n");

    const bodyNe = [
      `ज्योतिःसारः गोचर, ${rashi.ne}बाट गनिएको। चन्द्र ${moon.degree.toFixed(2)}° ${RASHIS[moon.rashi].ne}, ${NAKSHATRAS[moonNak].ne}, भाव ${moonHouse}: ${moonPhala.ne}।`,
      moonHouse === 8 ? "चन्द्र आठौंमा चन्द्राष्टम हो, र ज्योतिःसारःले त्यस भावमा रोग भन्छ।" : "",
      ...ORDER.map((id) => planetLine(id, positions, index, "ne")),
      remedyLine(positions, index, "ne"),
      `साइट सहायक, ज्योतिःसारःबाट होइन: शुभ रङ ${color.ne}, शुभ अङ्क ${lucky}।`,
    ]
      .filter(Boolean)
      .join("\n");

    const basisEn = [
      `Sunrise ${place.city} ${panchang.sunriseNpt} ${place.timeZone}. Lahiri ayanamsa ${panchang.ayanamsa.toFixed(4)}°.`,
      chartBasis(positions, lagna, "en"),
      influenceEn,
      `Namakshar: ${syllables}.`,
      "House results, daan, and the degree rule follow Jyotih Sara, printed pages 353-360.",
    ].join(" ");
    const basisNe = [
      `${place.cityNe} सूर्योदय ${panchang.sunriseNpt} स्थानीय समय। लाहिरी अयनांश ${panchang.ayanamsa.toFixed(4)}°।`,
      chartBasis(positions, lagna, "ne"),
      influenceNe,
      `नामाक्षर: ${syllables}।`,
      "भावफल, दान र अंशको नियम ज्योतिःसारः, पृष्ठ ३५३–३६० अनुसार छ।",
    ].join(" ");

    return {
      rashi: rashi.id,
      body_en: bodyEn,
      body_ne: bodyNe,
      basis_en: basisEn,
      basis_ne: basisNe,
      namakshar: syllables,
      influence_en: influenceEn,
      influence_ne: influenceNe,
    };
  });

  return { panchang, entries, positions };
}
