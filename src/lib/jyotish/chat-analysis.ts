import { RASHIS } from "../rashis";

export type Dignity = "uchcha" | "neecha" | "swa" | "moolatrikona" | "mitra" | "sama" | "shatru" | "node";

const GRAHA_ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"] as const;
export type GrahaId = (typeof GRAHA_ORDER)[number];

const NAME_TO_ID: Record<string, GrahaId> = {
  Sun: "surya", Moon: "chandra", Mars: "mangal", Mercury: "budha", Jupiter: "guru",
  Venus: "shukra", Saturn: "shani", Rahu: "rahu", Ketu: "ketu",
};

/** Own signs. Jyotih Sara rashi-lord list, p. 338. */
const OWN: Record<string, number[]> = {
  surya: [4], chandra: [3], mangal: [0, 7], budha: [2, 5], guru: [8, 11], shukra: [1, 6], shani: [9, 10],
};

/** Exaltation signs. Jyotih Sara pp. 322 and 338. Debilitation is the 7th from exaltation, p. 338. */
const UCHCHA: Record<string, number> = {
  surya: 0, chandra: 1, mangal: 9, budha: 5, guru: 3, shukra: 11, shani: 6, rahu: 2, ketu: 8,
};

const SIGN_LORD = ["mangal", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangal", "guru", "shani", "shani", "guru"];

/** Natural friendship, Jyotih Sara pp. 160-161 and the maitri chakra on p. 170. */
const FRIEND: Record<string, string[]> = {
  surya: ["chandra", "mangal", "guru"],
  chandra: ["surya", "budha"],
  mangal: ["surya", "chandra", "guru"],
  budha: ["surya", "shukra"],
  guru: ["surya", "chandra", "mangal"],
  shukra: ["budha", "shani"],
  shani: ["budha", "shukra"],
};
const ENEMY: Record<string, string[]> = {
  surya: ["shukra", "shani"],
  chandra: [],
  mangal: ["budha"],
  budha: ["chandra"],
  guru: ["budha", "shukra"],
  shukra: ["surya", "chandra"],
  shani: ["surya", "chandra", "mangal"],
};

export const GRAHA_LABEL: Record<GrahaId, { en: string; ne: string }> = {
  surya: { en: "Sun", ne: "सूर्य" },
  chandra: { en: "Moon", ne: "चन्द्र" },
  mangal: { en: "Mars", ne: "मंगल" },
  budha: { en: "Mercury", ne: "बुध" },
  guru: { en: "Jupiter", ne: "गुरु" },
  shukra: { en: "Venus", ne: "शुक्र" },
  shani: { en: "Saturn", ne: "शनि" },
  rahu: { en: "Rahu", ne: "राहु" },
  ketu: { en: "Ketu", ne: "केतु" },
};

type Position = { name: string; sign?: string; signNe?: string; house?: number; degree?: number };

function signIndex(position: Position) {
  return RASHIS.findIndex((rashi) => rashi.roman === position.sign || rashi.ne === position.signNe || rashi.en === position.sign);
}

function relation(graha: string, lord: string) {
  if (graha === lord) return "swa" as const;
  if (FRIEND[graha]?.includes(lord)) return "mitra" as const;
  if (ENEMY[graha]?.includes(lord)) return "shatru" as const;
  return "sama" as const;
}

export function dignityOf(graha: GrahaId, sign: number): Dignity {
  if (graha === "rahu" || graha === "ketu") {
    if (UCHCHA[graha] === sign) return "uchcha";
    if ((UCHCHA[graha] + 6) % 12 === sign) return "neecha";
    return "node";
  }
  if (UCHCHA[graha] === sign) return "uchcha";
  if ((UCHCHA[graha] + 6) % 12 === sign) return "neecha";
  if (OWN[graha]?.includes(sign)) return "swa";
  return relation(graha, SIGN_LORD[sign]);
}

export function analyzeChart(chart: {
  lagna?: { id?: string; ne?: string; en?: string };
  positions?: Position[];
  dasha?: { mahadasha?: { lord?: string; start?: string; end?: string }; antardasha?: { lord?: string; start?: string; end?: string } };
}) {
  const lagnaIndex = RASHIS.findIndex((rashi) => rashi.id === chart.lagna?.id);
  const moon = chart.positions?.find((item) => item.name === "Moon");
  const moonSign = moon ? signIndex(moon) : -1;
  const grahas = GRAHA_ORDER.map((id) => {
    const position = chart.positions?.find((item) => NAME_TO_ID[item.name] === id);
    const sign = position ? signIndex(position) : -1;
    const house = position?.house ?? (sign >= 0 && lagnaIndex >= 0 ? ((sign - lagnaIndex + 12) % 12) + 1 : 0);
    const moonHouse = sign >= 0 && moonSign >= 0 ? ((sign - moonSign + 12) % 12) + 1 : 0;
    const lordships = lagnaIndex < 0 ? [] : SIGN_LORD.flatMap((lord, index) => lord === id ? [((index - lagnaIndex + 12) % 12) + 1] : []);
    const withOthers = (chart.positions ?? []).filter((item) => item.name !== position?.name && item.sign === position?.sign).map((item) => item.name);
    return {
      id,
      sign: sign >= 0 ? RASHIS[sign].en : "",
      signNe: sign >= 0 ? RASHIS[sign].ne : "",
      house,
      moonHouse,
      dignity: sign >= 0 ? dignityOf(id, sign) : "sama",
      lordships,
      conjunct: withOthers,
      degree: position?.degree ?? null,
    };
  });
  const byId = Object.fromEntries(grahas.map((graha) => [graha.id, graha]));
  const maha = chart.dasha?.mahadasha?.lord as GrahaId | undefined;
  const antar = chart.dasha?.antardasha?.lord as GrahaId | undefined;
  const mutual = maha && antar && maha !== "rahu" && maha !== "ketu" && antar !== "rahu" && antar !== "ketu"
    ? relation(maha, antar)
    : "sama";
  return {
    lagna: chart.lagna,
    moonSign: moonSign >= 0 ? RASHIS[moonSign].en : "",
    moonSignNe: moonSign >= 0 ? RASHIS[moonSign].ne : "",
    grahas,
    byId,
    dasha: {
      mahadasha: maha ? { lord: maha, ...byId[maha], start: chart.dasha?.mahadasha?.start, end: chart.dasha?.mahadasha?.end } : null,
      antardasha: antar ? { lord: antar, ...byId[antar], start: chart.dasha?.antardasha?.start, end: chart.dasha?.antardasha?.end } : null,
      mutual,
    },
    sources: {
      dignity: [322, 338, 356, 361],
      friendship: [170],
      dasha: [362, 363, 364, 365],
      bhava: [330, 331],
      aspects: [360],
    },
  };
}
