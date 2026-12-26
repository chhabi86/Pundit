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

export const RASHIFAL_ENGINE = "jyotih-sara-gochar-v2";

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

function pickActive(positions: GrahaPosition[], fromRashi: number, ids: GocharPlanet[], used: Set<GocharPlanet>) {
  return ids.find((id) => !used.has(id) && isFull(positions, id)) ?? null;
}

function sentence(id: GocharPlanet, positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const house = houseOf(positions, id, fromRashi);
  const text = practicalPhala(id, house);
  return lang === "ne" ? text.ne : text.en;
}

function dayLines(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const used = new Set<GocharPlanet>();
  const lines: string[] = [];
  const themes: GocharPlanet[][] = [
    ["chandra"],
    ["surya", "shani", "budha"],
    ["guru", "shukra", "mangal"],
    ["shukra", "chandra", "guru"],
    ["mangal", "shani", "chandra"],
    ["rahu", "ketu"],
  ];
  for (const theme of themes) {
    const id = pickActive(positions, fromRashi, theme, used);
    if (!id) continue;
    used.add(id);
    lines.push(sentence(id, positions, fromRashi, lang));
  }
  if (lines.length === 0) {
    const fallback = ORDER.find((id) => isFull(positions, id));
    if (fallback) lines.push(sentence(fallback, positions, fromRashi, lang));
  }
  return lines;
}

function remedyLine(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const priority: GocharPlanet[] = ["chandra", "shani", "guru", "mangal", "surya", "rahu", "ketu", "shukra", "budha"];
  const id = priority.find((planet) => isFull(positions, planet) && !isGocharFavorable(planet, houseOf(positions, planet, fromRashi)));
  if (!id) return "";
  const items = lang === "ne" ? GRAHA_DAAN[id].ne : GRAHA_DAAN[id].en;
  if (lang === "ne") return `आज ${items} दान गर्नुहोस्।`;
  return `Today, offer ${items} as daan.`;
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
    const lucky = ((moonNak + index) % 9) + 1;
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
