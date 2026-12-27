import { NAKSHATRAS, nakshatraIndex, padaIndex, rashiIndex } from "./constants";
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

const YONI_NAMES_NE = [
  "अश्व",
  "गज",
  "मेष",
  "सर्प",
  "श्वान",
  "मार्जार",
  "मूषक",
  "गौ",
  "महिष",
  "व्याघ्र",
  "मृग",
  "वानर",
  "नकुल",
  "सिंह",
] as const;

/** Nakshatra yoni, Ashwini through Revati. Jyotih Sara pp. 159–160. */
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];

/** Yoni guna chakra, Jyotih Sara p. 170. Rows and columns follow YONI_NAMES. */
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

/** 0 Deva, 1 Manushya, 2 Rakshasa. Jyotih Sara pp. 161–162. */
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const GANA_NAMES = ["Deva", "Manushya", "Rakshasa"] as const;
const GANA_NAMES_NE = ["देव", "मनुष्य", "राक्षस"] as const;

/** Rows bride, columns groom. Stored as [groom][bride]. */
const GANA_SCORE = [
  [6, 6, 1],
  [5, 6, 0],
  [1, 0, 6],
];

/** 0 Adi, 1 Madhya, 2 Antya. Jyotih Sara p. 164. */
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
const NADI_NAMES = ["Adi", "Madhya", "Antya"] as const;
const NADI_NAMES_NE = ["आदि", "मध्य", "अन्त्य"] as const;

/** Varna rank: 4 Brahmin, 3 Kshatriya, 2 Vaishya, 1 Shudra. */
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];
const VARNA_NAMES = ["", "Shudra", "Vaishya", "Kshatriya", "Brahmin"] as const;
const VARNA_NAMES_NE = ["", "शूद्र", "वैश्य", "क्षत्रिय", "ब्राह्मण"] as const;

/** Rashi-lord varna, verse 360, p. 172. */
const LORD_VARNA: Record<string, number> = {
  guru: 4,
  shukra: 4,
  surya: 3,
  mangal: 3,
  chandra: 2,
  budha: 1,
  shani: 1,
};

const LORDS = ["mangal", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangal", "guru", "shani", "shani", "guru"];
const LORD_NE: Record<string, string> = {
  surya: "सूर्य",
  chandra: "चन्द्र",
  mangal: "मंगल",
  budha: "बुध",
  guru: "गुरु",
  shukra: "शुक्र",
  shani: "शनि",
};
const LORD_ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani"] as const;

/** Printed maitri chakra, p. 170. */
const MAITRI_TABLE = [
  [5, 5, 5, 4, 5, 0, 0],
  [5, 5, 4, 1, 4, 1, 1],
  [5, 4, 5, 1, 5, 3, 1],
  [4, 1, 1, 5, 1, 5, 4],
  [5, 4, 5, 1, 5, 0, 3],
  [0, 1, 3, 5, 0, 5, 5],
  [0, 1, 1, 4, 3, 5, 5],
];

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

/**
 * Vashya guna, p. 169. Groups: 0 chatushpada, 1 manava, 2 jala, 3 vana/sarpa, 4 keeta.
 * Stored as [groom][bride].
 */
const VASHYA_SCORE = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 0],
  [1, 1, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 0, 1, 0, 2],
];

const MRITYU_SHADASHTAKA = new Set(["0-5", "1-8", "2-7", "3-10", "4-9", "6-11"]);
const PRITI_SHADASHTAKA = new Set(["0-7", "2-9", "5-10", "1-6", "4-11", "3-8"]);

const RASHI_NE = ["मेष", "वृष", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"];
const RASHI_EN = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"];

export type BirthMoment = {
  date: string;
  time: string;
  utcOffsetMinutes: number;
};

export type MoonProfile = {
  sidereal: number;
  rashi: number;
  degree: number;
  nakshatra: number;
  pada: number;
};

export type MatchVerdict = "match" | "match_with_parihar" | "mismatch";

export type MatchPart = {
  key: string;
  keyNe: string;
  score: number;
  raw: number;
  max: number;
  reasonEn: string;
  reasonNe: string;
  dosha: boolean;
  pariharEn: string | null;
  pariharNe: string | null;
};

function moment(input: BirthMoment): Date {
  const sign = input.utcOffsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(input.utcOffsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return new Date(`${input.date}T${input.time || "12:00"}:00${sign}${hh}:${mm}`);
}

export function moonProfile(input: BirthMoment): MoonProfile {
  const moon = grahaPositions(moment(input)).find((item) => item.id === "chandra");
  if (!moon) throw new Error("Moon missing");
  return {
    sidereal: moon.sidereal,
    rashi: rashiIndex(moon.sidereal),
    degree: moon.degree,
    nakshatra: nakshatraIndex(moon.sidereal),
    pada: padaIndex(moon.sidereal) + 1,
  };
}

function pairKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function relation(from: string, to: string): "friend" | "neutral" | "enemy" {
  if (from === to || FRIEND[from]?.includes(to)) return "friend";
  if (ENEMY[from]?.includes(to)) return "enemy";
  return "neutral";
}

function mutualFriends(a: string, b: string): boolean {
  return a !== b && relation(a, b) === "friend" && relation(b, a) === "friend";
}

function maitriScore(lordA: string, lordB: string): number {
  const i = LORD_ORDER.indexOf(lordA as (typeof LORD_ORDER)[number]);
  const j = LORD_ORDER.indexOf(lordB as (typeof LORD_ORDER)[number]);
  if (i < 0 || j < 0) return 0;
  return MAITRI_TABLE[i][j];
}

/** 0 chatushpada, 1 dvipada, 2 jalachara, 3 sarpa, 4 keeta. Jyotih Sara p. 158. */
export function vashyaGroup(rashi: number, degree: number): number {
  if (rashi === 0 || rashi === 1 || rashi === 4) return 0;
  if (rashi === 3) return 4;
  if (rashi === 7) return 3;
  if (rashi === 8) return degree < 15 ? 1 : 0;
  if (rashi === 9) return degree < 15 ? 0 : 2;
  if (rashi === 10 || rashi === 11) return 2;
  return 1;
}

function taraRemainder(fromNak: number, toNak: number): number {
  const count = ((toNak - fromNak + 27) % 27) + 1;
  const rem = count % 9;
  return rem === 0 ? 9 : rem;
}

function taraBad(fromNak: number, toNak: number): boolean {
  const rem = taraRemainder(fromNak, toNak);
  return rem === 3 || rem === 5 || rem === 7;
}

function navamshaLord(rashi: number, degree: number): string {
  const part = Math.min(8, Math.floor(degree / (30 / 9)));
  // Fire signs start at Mesha, earth at Makara, air at Tula, water at Karka.
  const elementStart = [0, 9, 6, 3][rashi % 4];
  return LORDS[(elementStart + part) % 12];
}

function effectiveVarna(rashi: number): { rank: number; usedLord: boolean } {
  const rashiRank = VARNA[rashi];
  const lordRank = LORD_VARNA[LORDS[rashi]] ?? rashiRank;
  if (lordRank > rashiRank) return { rank: lordRank, usedLord: true };
  return { rank: rashiRank, usedLord: false };
}

function bhakootDistance(from: number, to: number): number {
  return ((to - from + 12) % 12) + 1;
}

function isDushtaBhakoota(distance: number): boolean {
  return distance === 2 || distance === 5 || distance === 6 || distance === 8 || distance === 9 || distance === 12;
}

type DoshaKind = "nadi" | "gana" | "bhakoota" | "mrityu" | "yoni" | "varna" | "tara";

function describePerson(profile: MoonProfile) {
  const nak = NAKSHATRAS[profile.nakshatra];
  return {
    moon: profile.sidereal,
    rashi: profile.rashi,
    rashiEn: RASHI_EN[profile.rashi],
    rashiNe: RASHI_NE[profile.rashi],
    nakshatra: nak.en,
    nakshatraNe: nak.ne,
    pada: profile.pada,
    yoni: YONI_NAMES[YONI[profile.nakshatra]],
    yoniNe: YONI_NAMES_NE[YONI[profile.nakshatra]],
    gana: GANA_NAMES[GANA[profile.nakshatra]],
    ganaNe: GANA_NAMES_NE[GANA[profile.nakshatra]],
    nadi: NADI_NAMES[NADI[profile.nakshatra]],
    nadiNe: NADI_NAMES_NE[NADI[profile.nakshatra]],
    varna: VARNA_NAMES[VARNA[profile.rashi]],
    varnaNe: VARNA_NAMES_NE[VARNA[profile.rashi]],
  };
}

export function scoreMatch(groom: MoonProfile, bride: MoonProfile) {
  const lordG = LORDS[groom.rashi];
  const lordB = LORDS[bride.rashi];
  const navG = navamshaLord(groom.rashi, groom.degree);
  const navB = navamshaLord(bride.rashi, bride.degree);
  const sameLord = lordG === lordB;
  const lordMaitri = mutualFriends(lordG, lordB);
  const navamshaMaitri = navG === navB || mutualFriends(navG, navB);
  const grahaMaitri = maitriScore(lordG, lordB);
  const grahaMaitriFull = grahaMaitri === 5;

  const varnaG = effectiveVarna(groom.rashi);
  const varnaB = effectiveVarna(bride.rashi);
  const varnaRaw = VARNA[groom.rashi] >= VARNA[bride.rashi] ? 1 : 0;
  const varnaParihar = varnaRaw === 0 && varnaG.rank >= varnaB.rank;
  const varnaScore = varnaRaw === 1 || varnaParihar ? 1 : 0;

  const vashya = VASHYA_SCORE[vashyaGroup(groom.rashi, groom.degree)][vashyaGroup(bride.rashi, bride.degree)];

  const taraGBad = taraBad(groom.nakshatra, bride.nakshatra);
  const taraBBad = taraBad(bride.nakshatra, groom.nakshatra);
  const tara = (taraGBad ? 0 : 1.5) + (taraBBad ? 0 : 1.5);
  const taraShuddhi = !taraGBad && !taraBBad;

  const yoni = YONI_SCORE[YONI[groom.nakshatra]][YONI[bride.nakshatra]];
  const yoniMaitri = yoni >= 3;

  const ganaRaw = GANA_SCORE[GANA[groom.nakshatra]][GANA[bride.nakshatra]];
  const distance = bhakootDistance(groom.rashi, bride.rashi);
  const reverse = bhakootDistance(bride.rashi, groom.rashi);
  const dushta = isDushtaBhakoota(distance);
  const key = pairKey(groom.rashi, bride.rashi);
  const mrityu = dushta && (distance === 6 || distance === 8) && MRITYU_SHADASHTAKA.has(key);
  const priti = dushta && (distance === 6 || distance === 8) && PRITI_SHADASHTAKA.has(key);
  const navapanchaka = distance === 5 || distance === 9;
  const dirdwadasha = distance === 2 || distance === 12;
  const nadiRaw = NADI[groom.nakshatra] === NADI[bride.nakshatra] ? 0 : 8;

  const sameRashi = groom.rashi === bride.rashi;
  const sameNak = groom.nakshatra === bride.nakshatra;
  const padaDiff = groom.pada !== bride.pada;
  const nadiGanaParihar =
    (sameRashi && !sameNak) || (sameNak && !sameRashi) || (sameNak && padaDiff);

  let bhakootRaw = 7;
  if (sameNak && padaDiff) {
    bhakootRaw = 1;
  } else if (dushta) {
    bhakootRaw = yoniMaitri && distance >= 7 ? 4 : 0;
  } else if (sameRashi && !sameNak) {
    bhakootRaw = 5;
  }

  const bhakootReasons: { en: string; ne: string }[] = [];
  if (dushta) {
    if (sameLord) bhakootReasons.push({ en: "same rashi lord (ekadhipatya)", ne: "एकाधिपत्य" });
    if (lordMaitri) bhakootReasons.push({ en: "mutual friendship of the rashi lords", ne: "राशीशको परस्पर मित्रता" });
    if (navamshaMaitri) {
      bhakootReasons.push({ en: "friendship of the navamsha lords", ne: "नवांशेश मैत्री" });
    }
    if (vashya === 2) bhakootReasons.push({ en: "rashi vashya", ne: "राशिवश्यता" });
    if (taraShuddhi) bhakootReasons.push({ en: "both taras are auspicious", ne: "ताराशुद्धि" });
    if (grahaMaitriFull) bhakootReasons.push({ en: "full graha maitri", ne: "पूर्ण ग्रहमैत्री" });
    if (navapanchaka && bride.rashi === (groom.rashi + 4) % 12) {
      bhakootReasons.push({
        en: "bride is 5th from the groom, so navapanchaka is auspicious",
        ne: "वरबाट कन्या पाँचौं राशिमा भएकाले नवपञ्चक शुभ",
      });
    }
    if (priti && (sameLord || lordMaitri)) {
      bhakootReasons.push({ en: "this is priti shadashtaka with friendly lords", ne: "प्रीतिषडाष्टक र मित्र स्वामी" });
    }
  }
  const bhakootParihar = dushta && bhakootReasons.length > 0;
  const bhakootScore = bhakootParihar ? 7 : bhakootRaw;

  const ganaReasons: { en: string; ne: string }[] = [];
  if (ganaRaw < 6) {
    if (nadiGanaParihar) {
      ganaReasons.push({
        en: sameNak && padaDiff ? "same nakshatra, different pada" : sameRashi ? "same rashi, different nakshatra" : "same nakshatra, different rashi",
        ne: sameNak && padaDiff ? "नक्षत्र एउटै, चरण फरक" : sameRashi ? "राशि एउटै, नक्षत्र फरक" : "नक्षत्र एउटै, राशि फरक",
      });
    }
    if (lordMaitri || sameLord) ganaReasons.push({ en: "rashi-lord friendship", ne: "राशीश मैत्री" });
    if ((lordMaitri || sameLord) && navamshaMaitri) {
      ganaReasons.push({ en: "rashi and navamsha lords are both friendly", ne: "राशीश र नवांशेश दुवै मित्र" });
    }
    if (grahaMaitriFull) ganaReasons.push({ en: "graha maitri", ne: "ग्रहमैत्री" });
  }
  const ganaParihar = ganaRaw < 6 && ganaReasons.length > 0;
  const ganaScore = ganaParihar ? 6 : ganaRaw;

  const nadiReasons: { en: string; ne: string }[] = [];
  if (nadiRaw === 0 && nadiGanaParihar) {
    nadiReasons.push({
      en: sameNak && padaDiff ? "same nakshatra, different pada" : sameRashi ? "same rashi, different nakshatra" : "same nakshatra, different rashi",
      ne: sameNak && padaDiff ? "नक्षत्र एउटै, चरण फरक" : sameRashi ? "राशि एउटै, नक्षत्र फरक" : "नक्षत्र एउटै, राशि फरक",
    });
  }
  const nadiParihar = nadiRaw === 0 && nadiReasons.length > 0;
  const nadiScore = nadiParihar ? 8 : nadiRaw;

  const yoniReasons: { en: string; ne: string }[] = [];
  if (yoni <= 1 && (lordMaitri || sameLord || grahaMaitriFull)) {
    yoniReasons.push({ en: "rashi-lord or graha friendship", ne: "राशीश वा ग्रह मैत्री" });
  }
  const yoniParihar = yoni <= 1 && yoniReasons.length > 0;
  const yoniScore = yoniParihar ? 4 : yoni;

  const varnaReasons: { en: string; ne: string }[] = [];
  if (varnaParihar) {
    varnaReasons.push({ en: "rashi-lord varna is taken, verse 360", ne: "राशीश वर्ण लिइयो, श्लोक ३६०" });
  } else if (varnaScore === 0 && (lordMaitri || sameLord || grahaMaitriFull)) {
    varnaReasons.push({ en: "rashi-lord or graha friendship", ne: "राशीश वा ग्रह मैत्री" });
  }
  const varnaCanceled = varnaScore === 0 && varnaReasons.length > 0;
  const varnaFinal = varnaCanceled ? 1 : varnaScore;

  const taraReasons: { en: string; ne: string }[] = [];
  if (tara < 3 && grahaMaitriFull) taraReasons.push({ en: "graha maitri", ne: "ग्रहमैत्री" });
  const taraParihar = tara < 3 && taraReasons.length > 0;
  const taraScore = taraParihar ? 3 : tara;

  const parts: MatchPart[] = [
    {
      key: "Varna",
      keyNe: "वर्ण",
      score: varnaFinal,
      raw: varnaRaw,
      max: 1,
      reasonEn: varnaParihar
        ? `Groom ${VARNA_NAMES[varnaG.rank]}, bride ${VARNA_NAMES[varnaB.rank]}, using rashi-lord varna.`
        : `Groom ${VARNA_NAMES[VARNA[groom.rashi]]}, bride ${VARNA_NAMES[VARNA[bride.rashi]]}.`,
      reasonNe: varnaParihar
        ? `वर ${VARNA_NAMES_NE[varnaG.rank]}, कन्या ${VARNA_NAMES_NE[varnaB.rank]}, राशीश वर्णअनुसार।`
        : `वर ${VARNA_NAMES_NE[VARNA[groom.rashi]]}, कन्या ${VARNA_NAMES_NE[VARNA[bride.rashi]]}।`,
      dosha: varnaRaw === 0,
      pariharEn: varnaReasons[0]?.en ?? null,
      pariharNe: varnaReasons[0]?.ne ?? null,
    },
    {
      key: "Vashya",
      keyNe: "वश्य",
      score: vashya,
      raw: vashya,
      max: 2,
      reasonEn: "Vashya points from the printed guna chart.",
      reasonNe: "मुद्रित वश्य गुणचक्रअनुसार अङ्क।",
      dosha: vashya === 0,
      pariharEn: null,
      pariharNe: null,
    },
    {
      key: "Tara",
      keyNe: "तारा",
      score: taraScore,
      raw: tara,
      max: 3,
      reasonEn: tara === 3 ? "Both tara counts are auspicious." : tara === 1.5 ? "One tara is auspicious and one is not." : "Both tara counts are inauspicious.",
      reasonNe: tara === 3 ? "दुवै तारा शुभ छन्।" : tara === 1.5 ? "एक तारा शुभ, एक अशुभ।" : "दुवै तारा अशुभ छन्।",
      dosha: tara < 3,
      pariharEn: taraReasons[0]?.en ?? null,
      pariharNe: taraReasons[0]?.ne ?? null,
    },
    {
      key: "Yoni",
      keyNe: "योनि",
      score: yoniScore,
      raw: yoni,
      max: 4,
      reasonEn: `${YONI_NAMES[YONI[groom.nakshatra]]} and ${YONI_NAMES[YONI[bride.nakshatra]]}.`,
      reasonNe: `${YONI_NAMES_NE[YONI[groom.nakshatra]]} र ${YONI_NAMES_NE[YONI[bride.nakshatra]]}।`,
      dosha: yoni <= 1,
      pariharEn: yoniReasons[0]?.en ?? null,
      pariharNe: yoniReasons[0]?.ne ?? null,
    },
    {
      key: "Graha Maitri",
      keyNe: "ग्रहमैत्री",
      score: grahaMaitri,
      raw: grahaMaitri,
      max: 5,
      reasonEn: `Rashi lords ${lordG} and ${lordB}.`,
      reasonNe: `राशीश ${LORD_NE[lordG]} र ${LORD_NE[lordB]}।`,
      dosha: grahaMaitri <= 1,
      pariharEn: null,
      pariharNe: null,
    },
    {
      key: "Gana",
      keyNe: "गण",
      score: ganaScore,
      raw: ganaRaw,
      max: 6,
      reasonEn: `Groom ${GANA_NAMES[GANA[groom.nakshatra]]}, bride ${GANA_NAMES[GANA[bride.nakshatra]]}.`,
      reasonNe: `वर ${GANA_NAMES_NE[GANA[groom.nakshatra]]}, कन्या ${GANA_NAMES_NE[GANA[bride.nakshatra]]}।`,
      dosha: ganaRaw < 6,
      pariharEn: ganaReasons[0]?.en ?? null,
      pariharNe: ganaReasons[0]?.ne ?? null,
    },
    {
      key: "Bhakoota",
      keyNe: "भकूट",
      score: bhakootScore,
      raw: bhakootRaw,
      max: 7,
      reasonEn: bhakootReasonEn(distance, mrityu, priti, navapanchaka, dirdwadasha, sameRashi, sameNak, padaDiff),
      reasonNe: bhakootReasonNe(distance, mrityu, priti, navapanchaka, dirdwadasha, sameRashi, sameNak, padaDiff),
      dosha: dushta,
      pariharEn: bhakootReasons.map((item) => item.en).join("; ") || null,
      pariharNe: bhakootReasons.map((item) => item.ne).join("; ") || null,
    },
    {
      key: "Nadi",
      keyNe: "नाडी",
      score: nadiScore,
      raw: nadiRaw,
      max: 8,
      reasonEn:
        nadiRaw === 8
          ? `Different nadi: ${NADI_NAMES[NADI[groom.nakshatra]]} and ${NADI_NAMES[NADI[bride.nakshatra]]}.`
          : `Same nadi: ${NADI_NAMES[NADI[groom.nakshatra]]}.`,
      reasonNe:
        nadiRaw === 8
          ? `नाडी फरक: ${NADI_NAMES_NE[NADI[groom.nakshatra]]} र ${NADI_NAMES_NE[NADI[bride.nakshatra]]}।`
          : `नाडी एउटै: ${NADI_NAMES_NE[NADI[groom.nakshatra]]}।`,
      dosha: nadiRaw === 0,
      pariharEn: nadiReasons[0]?.en ?? null,
      pariharNe: nadiReasons[0]?.ne ?? null,
    },
  ];

  const rawTotal = parts.reduce((sum, part) => sum + part.raw, 0);
  const total = parts.reduce((sum, part) => sum + part.score, 0);

  const active: DoshaKind[] = [];
  if (nadiRaw === 0 && !nadiParihar) active.push("nadi");
  if (mrityu && !bhakootParihar) active.push("mrityu");
  else if (dushta && !bhakootParihar) active.push("bhakoota");
  if (ganaRaw === 0 && !ganaParihar) active.push("gana");

  const canceledMajor =
    (nadiRaw === 0 && nadiParihar) || (dushta && bhakootParihar) || (ganaRaw === 0 && ganaParihar);

  const remainingDefects: DoshaKind[] = [...active];
  if (ganaRaw < 6 && !ganaParihar) remainingDefects.push("gana");
  if (yoni <= 1 && !yoniParihar) remainingDefects.push("yoni");
  if (varnaFinal === 0) remainingDefects.push("varna");
  if (taraScore < 3) remainingDefects.push("tara");

  let verdict: MatchVerdict = "match";
  if (total < 18 || active.length > 0) verdict = "mismatch";
  else if (canceledMajor) verdict = "match_with_parihar";

  const explanation = explain(verdict, total, rawTotal, active, parts, canceledMajor);
  const remedy = remedyFor(remainingDefects);

  return {
    total,
    rawTotal,
    max: 36,
    verdict,
    verdictEn: verdict === "match" ? "Matches" : verdict === "match_with_parihar" ? "Matches with cancellation" : "Does not match",
    verdictNe: verdict === "match" ? "कुण्डली मिल्छ" : verdict === "match_with_parihar" ? "दोष परिहारसहित मिल्छ" : "कुण्डली मिल्दैन",
    explanationEn: explanation.en,
    explanationNe: explanation.ne,
    remedyEn: remedy?.en ?? null,
    remedyNe: remedy?.ne ?? null,
    parts,
    groom: describePerson(groom),
    bride: describePerson(bride),
    distance,
    reverseDistance: reverse,
  };
}

function bhakootReasonEn(
  distance: number,
  mrityu: boolean,
  priti: boolean,
  navapanchaka: boolean,
  dirdwadasha: boolean,
  sameRashi: boolean,
  sameNak: boolean,
  padaDiff: boolean,
): string {
  if (sameNak && padaDiff) return "Same nakshatra and different pada.";
  if (mrityu) return "Mrityu shadashtaka, the 6/8 death pair.";
  if (priti) return "Priti shadashtaka, the friendly 6/8 pair.";
  if (distance === 6 || distance === 8) return "Shadashtaka, a 6/8 rashi distance.";
  if (navapanchaka) return "Navapanchaka, a 5/9 rashi distance.";
  if (dirdwadasha) return "Dirdwadasha, a 2/12 rashi distance.";
  if (sameRashi && !sameNak) return "Same rashi and different nakshatra.";
  return "The rashi distance is auspicious for bhakoota.";
}

function bhakootReasonNe(
  distance: number,
  mrityu: boolean,
  priti: boolean,
  navapanchaka: boolean,
  dirdwadasha: boolean,
  sameRashi: boolean,
  sameNak: boolean,
  padaDiff: boolean,
): string {
  if (sameNak && padaDiff) return "नक्षत्र एउटै, चरण फरक।";
  if (mrityu) return "मृत्युषडाष्टक, ६/८ को मृत्यु जोडी।";
  if (priti) return "प्रीतिषडाष्टक, ६/८ को मित्र जोडी।";
  if (distance === 6 || distance === 8) return "षडाष्टक, राशि दूरी ६/८।";
  if (navapanchaka) return "नवपञ्चक, राशि दूरी ५/९।";
  if (dirdwadasha) return "द्विर्द्वादश, राशि दूरी २/१२।";
  if (sameRashi && !sameNak) return "राशि एउटै, नक्षत्र फरक।";
  return "भकूटका लागि राशि दूरी शुभ छ।";
}

function explain(
  verdict: MatchVerdict,
  total: number,
  rawTotal: number,
  active: DoshaKind[],
  parts: MatchPart[],
  canceledMajor: boolean,
) {
  const strong = parts.filter((part) => part.score >= part.max * 0.75).map((part) => part.key);
  const strongNe = parts.filter((part) => part.score >= part.max * 0.75).map((part) => part.keyNe);
  const canceled = parts.filter((part) => part.pariharEn).map((part) => `${part.key} (${part.pariharEn})`);
  const canceledNe = parts.filter((part) => part.pariharNe).map((part) => `${part.keyNe} (${part.pariharNe})`);
  const tier = total > 18 ? "above 18" : total === 18 ? "exactly 18, which Jyotih Sara calls madhyama" : "below 18";
  const tierNe = total > 18 ? "18 भन्दा बढी" : total === 18 ? "पूरा 18, जसलाई ज्योतिःसारः मध्यम भन्छ" : "18 भन्दा कम";

  if (verdict === "mismatch") {
    const why = active.map(doshaNameEn);
    const whyNe = active.map(doshaNameNe);
    const low = total < 18 ? ` The effective guna total is ${total}/36, ${tier}.` : ` The effective guna total is ${total}/36.`;
    const lowNe = total < 18 ? ` प्रभावकारी गुण ${total}/36 छ, ${tierNe}।` : ` प्रभावकारी गुण ${total}/36 छ।`;
    const doshaEn = why.length ? ` Uncanceled dosha: ${why.join(", ")}.` : "";
    const doshaNe = whyNe.length ? ` परिहार नभएको दोष: ${whyNe.join(", ")}।` : "";
    return {
      en: `The kundalis do not match.${doshaEn}${low} Raw guna before cancellation is ${rawTotal}/36.`,
      ne: `कुण्डली मिल्दैन।${doshaNe}${lowNe} परिहारअघिको गुण ${rawTotal}/36 हो।`,
    };
  }

  if (verdict === "match_with_parihar" || canceledMajor) {
    return {
      en: `The kundalis match with cancellation. Effective guna ${total}/36, ${tier}. Cleared dosha: ${canceled.join("; ") || "a printed parihar"}. Strong kootas: ${strong.join(", ") || "the remaining kootas"}.`,
      ne: `दोष परिहारसहित कुण्डली मिल्छ। प्रभावकारी गुण ${total}/36, ${tierNe}। हटाइएको दोष: ${canceledNe.join("; ") || "मुद्रित परिहार"}। बलिया कूट: ${strongNe.join(", ") || "बाँकी कूट"}।`,
    };
  }

  return {
    en: `The kundalis match. Guna total ${total}/36, ${tier}. Strong kootas: ${strong.join(", ") || "the eight kootas together"}. No major dosha remains.`,
    ne: `कुण्डली मिल्छ। गुण ${total}/36, ${tierNe}। बलिया कूट: ${strongNe.join(", ") || "आठै कूट"}। ठूलो दोष बाँकी छैन।`,
  };
}

function doshaNameEn(kind: DoshaKind): string {
  if (kind === "nadi") return "Nadi dosha";
  if (kind === "mrityu") return "Mrityu shadashtaka";
  if (kind === "bhakoota") return "Bhakoota dosha";
  if (kind === "gana") return "Gana dosha";
  if (kind === "yoni") return "Yoni dosha";
  if (kind === "varna") return "Varna dosha";
  return "Tara dosha";
}

function doshaNameNe(kind: DoshaKind): string {
  if (kind === "nadi") return "नाडी दोष";
  if (kind === "mrityu") return "मृत्युषडाष्टक";
  if (kind === "bhakoota") return "भकूट दोष";
  if (kind === "gana") return "गण दोष";
  if (kind === "yoni") return "योनि दोष";
  if (kind === "varna") return "वर्ण दोष";
  return "तारा दोष";
}

function remedyFor(active: DoshaKind[]): { en: string; ne: string } | null {
  if (active.includes("nadi")) {
    return {
      en: "Jyotih Sara, verses 352–353: for Nadi dosha, arrange Mrityunjaya japa and give gold dakshina to Brahmins.",
      ne: "ज्योतिःसारः श्लोक ३५२–३५३: नाडी दोषमा मृत्युञ्जय जप गराई ब्राह्मणलाई सुवर्ण दक्षिणा दिनु।",
    };
  }
  if (active.length > 0) {
    return {
      en: "Jyotih Sara, verses 352–353: for varna and the other koota doshas, gold, cow, and cloth dana are the traditional remedy.",
      ne: "ज्योतिःसारः श्लोक ३५२–३५३: वर्णादि दोषमा सुवर्ण, गोदान र वस्त्रदान परम्परागत उपाय हुन्।",
    };
  }
  return null;
}

export function matchCharts(groom: BirthMoment, bride: BirthMoment) {
  return scoreMatch(moonProfile(groom), moonProfile(bride));
}
