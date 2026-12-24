import { NAKSHATRAS, nakshatraIndex, rashiIndex } from "./constants";
import { grahaPositions } from "./ephemeris";

const YONI_NAMES = [
  "Horse",
  "Elephant",
  "Sheep",
  "Serpent",
  "Dog",
  "Cat",
  "Rat",
  "Cow",
  "Buffalo",
  "Tiger",
  "Deer",
  "Monkey",
  "Mongoose",
  "Lion",
] as const;

/** Nakshatra yoni, Ashwini through Revati. */
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];

/** Common Ashtakoota yoni points. Rows and columns follow YONI_NAMES. */
const YONI_SCORE = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

/** 0 Deva, 1 Manushya, 2 Rakshasa. */
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_SCORE = [
  [6, 6, 1],
  [5, 6, 0],
  [1, 0, 6],
];

/** 0 Adi, 1 Madhya, 2 Antya. */
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];

/** Varna rank: 4 Brahmin, 3 Kshatriya, 2 Vaishya, 1 Shudra. */
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];

const LORDS = ["mangal", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangal", "guru", "shani", "shani", "guru"];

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

const VASHYA_SCORE = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

export type BirthMoment = {
  date: string;
  time: string;
  utcOffsetMinutes: number;
};

function moment(input: BirthMoment): Date {
  const sign = input.utcOffsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(input.utcOffsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return new Date(`${input.date}T${input.time || "12:00"}:00${sign}${hh}:${mm}`);
}

function moonOf(input: BirthMoment) {
  const moon = grahaPositions(moment(input)).find((item) => item.id === "chandra");
  if (!moon) throw new Error("Moon missing");
  return moon;
}

function relation(from: string, to: string): "friend" | "neutral" | "enemy" {
  if (from === to || FRIEND[from]?.includes(to)) return "friend";
  if (ENEMY[from]?.includes(to)) return "enemy";
  return "neutral";
}

function maitriScore(lordA: string, lordB: string): number {
  const ab = relation(lordA, lordB);
  const ba = relation(lordB, lordA);
  if (ab === "friend" && ba === "friend") return 5;
  if ((ab === "friend" && ba === "neutral") || (ab === "neutral" && ba === "friend")) return 4;
  if (ab === "neutral" && ba === "neutral") return 3;
  if ((ab === "friend" && ba === "enemy") || (ab === "enemy" && ba === "friend")) return 1;
  if ((ab === "neutral" && ba === "enemy") || (ab === "enemy" && ba === "neutral")) return 0.5;
  return 0;
}

function vashyaGroup(rashi: number, degree: number): number {
  if (rashi === 0 || rashi === 1) return 0;
  if (rashi === 3 || rashi === 11) return 2;
  if (rashi === 4) return 3;
  if (rashi === 7) return 4;
  if (rashi === 8) return degree < 15 ? 1 : 0;
  if (rashi === 9) return degree < 15 ? 0 : 2;
  return 1;
}

function taraScore(fromNak: number, toNak: number): number {
  const count = ((toNak - fromNak + 27) % 27) + 1;
  const rem = count % 9;
  return rem === 3 || rem === 5 || rem === 7 ? 0 : 1.5;
}

export function matchCharts(groom: BirthMoment, bride: BirthMoment) {
  const moonG = moonOf(groom);
  const moonB = moonOf(bride);
  const rashiG = rashiIndex(moonG.sidereal);
  const rashiB = rashiIndex(moonB.sidereal);
  const nakG = nakshatraIndex(moonG.sidereal);
  const nakB = nakshatraIndex(moonB.sidereal);

  const varna = VARNA[rashiG] >= VARNA[rashiB] ? 1 : 0;
  const vashya = VASHYA_SCORE[vashyaGroup(rashiG, moonG.degree)][vashyaGroup(rashiB, moonB.degree)];
  const tara = taraScore(nakG, nakB) + taraScore(nakB, nakG);
  const yoni = YONI_SCORE[YONI[nakG]][YONI[nakB]];
  const maitri = maitriScore(LORDS[rashiG], LORDS[rashiB]);
  const gana = GANA_SCORE[GANA[nakG]][GANA[nakB]];
  const distance = ((rashiB - rashiG + 12) % 12) + 1;
  const bhakoot = [2, 5, 6, 8, 9, 12].includes(distance) ? 0 : 7;
  const nadi = NADI[nakG] === NADI[nakB] ? 0 : 8;

  const parts = [
    { key: "Varna", score: varna, max: 1 },
    { key: "Vashya", score: vashya, max: 2 },
    { key: "Tara", score: tara, max: 3 },
    { key: "Yoni", score: yoni, max: 4 },
    { key: "Graha Maitri", score: maitri, max: 5 },
    { key: "Gana", score: gana, max: 6 },
    { key: "Bhakoot", score: bhakoot, max: 7 },
    { key: "Nadi", score: nadi, max: 8 },
  ];

  return {
    total: parts.reduce((sum, part) => sum + part.score, 0),
    max: 36,
    parts,
    groom: {
      moon: moonG.sidereal,
      rashi: rashiG,
      nakshatra: NAKSHATRAS[nakG].en,
      nakshatraNe: NAKSHATRAS[nakG].ne,
      yoni: YONI_NAMES[YONI[nakG]],
    },
    bride: {
      moon: moonB.sidereal,
      rashi: rashiB,
      nakshatra: NAKSHATRAS[nakB].en,
      nakshatraNe: NAKSHATRAS[nakB].ne,
      yoni: YONI_NAMES[YONI[nakB]],
    },
  };
}
