import { addDays } from "../localtime";
import type { Place } from "../places";
import { RASHIS } from "../rashis";
import { GRAHA_EN, GRAHA_NE, NAKSHATRAS, houseFrom, nakshatraIndex, padaIndex } from "./constants";
import { grahaPositions, sunriseAt, sunsetAt } from "./ephemeris";
import { adToBs, formatBs } from "./sambat";

const YEAR_MS = 365.25636 * 24 * 60 * 60 * 1000;

export const HODA_NE = [
  ["चु", "चे", "चो", "ला"],
  ["ली", "लु", "ले", "लो"],
  ["अ", "ई", "उ", "ए"],
  ["ओ", "वा", "वी", "वु"],
  ["वे", "वो", "का", "की"],
  ["कु", "घ", "ङ", "छ"],
  ["के", "को", "हा", "ही"],
  ["हु", "हे", "हो", "डा"],
  ["डि", "डु", "डा", "डो"],
  ["मा", "मी", "मु", "मे"],
  ["मो", "टा", "टी", "टु"],
  ["टे", "टो", "पा", "पी"],
  ["पु", "ष", "ण", "ठ"],
  ["पे", "पो", "रा", "री"],
  ["रु", "रे", "रो", "ता"],
  ["ती", "तु", "ते", "तो"],
  ["ना", "नी", "नु", "ने"],
  ["नो", "या", "यी", "यु"],
  ["य", "यो", "भा", "भी"],
  ["भु", "ध", "फा", "ढा"],
  ["भे", "भो", "जा", "ज"],
  ["खी", "खु", "खे", "खा"],
  ["गा", "गी", "गु", "गे"],
  ["गो", "सा", "सी", "सु"],
  ["से", "सो", "दा", "दी"],
  ["दु", "थ", "झ", "ञ"],
  ["दे", "दो", "चा", "ची"],
] as const;

export const HODA_EN = [
  ["Chu", "Che", "Cho", "La"],
  ["Li", "Lu", "Le", "Lo"],
  ["A", "I", "U", "E"],
  ["O", "Va", "Vi", "Vu"],
  ["Ve", "Vo", "Ka", "Ki"],
  ["Ku", "Gha", "Ng", "Chha"],
  ["Ke", "Ko", "Ha", "Hi"],
  ["Hu", "He", "Ho", "Da"],
  ["Di", "Du", "Da", "Do"],
  ["Ma", "Mi", "Mu", "Me"],
  ["Mo", "Ta", "Ti", "Tu"],
  ["Te", "To", "Pa", "Pi"],
  ["Pu", "Sha", "Na", "Tha"],
  ["Pe", "Po", "Ra", "Ri"],
  ["Ru", "Re", "Ro", "Ta"],
  ["Ti", "Tu", "Te", "To"],
  ["Na", "Ni", "Nu", "Ne"],
  ["No", "Ya", "Yi", "Yu"],
  ["Ya", "Yo", "Bha", "Bhi"],
  ["Bhu", "Dha", "Pha", "Dha"],
  ["Bhe", "Bho", "Ja", "Ja"],
  ["Khi", "Khu", "Khe", "Kha"],
  ["Ga", "Gi", "Gu", "Ge"],
  ["Go", "Sa", "Si", "Su"],
  ["Se", "So", "Da", "Di"],
  ["Du", "Tha", "Jha", "Nya"],
  ["De", "Do", "Cha", "Chi"],
] as const;

const MONTH_RASHI = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const EXALT: Record<string, number[]> = {
  surya: [0], chandra: [1], mangal: [9], budha: [5], guru: [3], shukra: [11], shani: [6], rahu: [8], ketu: [2],
};
const DEBIL: Record<string, number[]> = {
  surya: [6], chandra: [7], mangal: [3], budha: [11], guru: [9], shukra: [5], shani: [0], rahu: [2], ketu: [8],
};
const OWN: Record<string, number[]> = {
  surya: [4], chandra: [3], mangal: [0, 7], budha: [2, 5], guru: [8, 11], shukra: [1, 6], shani: [9, 10], rahu: [], ketu: [],
};
const LORDS = ["mangal", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangal", "guru", "shani", "shani", "guru"];

const TRIBHAGI = [
  { id: "surya", years: 4 },
  { id: "chandra", years: 6 + 8 / 12 },
  { id: "mangal", years: 4 + 8 / 12 },
  { id: "rahu", years: 12 },
  { id: "guru", years: 10 + 8 / 12 },
  { id: "shani", years: 12 + 8 / 12 },
  { id: "budha", years: 11 + 4 / 12 },
  { id: "ketu", years: 4 + 8 / 12 },
  { id: "shukra", years: 13 + 4 / 12 },
];

const YOGINI = [
  { id: "mangala", years: 1, pair: "chandra", en: "Mangala", ne: "मङ्गला" },
  { id: "pingala", years: 2, pair: "surya", en: "Pingala", ne: "पिङ्गला" },
  { id: "dhanya", years: 3, pair: "guru", en: "Dhanya", ne: "धान्या" },
  { id: "bhramari", years: 4, pair: "mangal", en: "Bhramari", ne: "भ्रामरी" },
  { id: "bhadrika", years: 5, pair: "budha", en: "Bhadrika", ne: "भद्रिका" },
  { id: "ulka", years: 6, pair: "shani", en: "Ulka", ne: "उल्का" },
  { id: "siddha", years: 7, pair: "shukra", en: "Siddha", ne: "सिद्धा" },
  { id: "sankata", years: 8, pair: "rahu", en: "Sankata", ne: "संकटा" },
];

const VIM = [
  { id: "ketu", years: 7, multiplier: 14 },
  { id: "shukra", years: 20, multiplier: 40 },
  { id: "surya", years: 6, multiplier: 12 },
  { id: "chandra", years: 10, multiplier: 20 },
  { id: "mangal", years: 7, multiplier: 14 },
  { id: "rahu", years: 18, multiplier: 36 },
  { id: "guru", years: 16, multiplier: 32 },
  { id: "shani", years: 19, multiplier: 38 },
  { id: "budha", years: 17, multiplier: 34 },
];


const BHAVA = [
  { en: "Tanu", ne: "तनु", aboutEn: "Body, appearance, knowledge, strength, mind, and character.", aboutNe: "शरीर, रूप, ज्ञान, बल, मन र स्वभाव।" },
  { en: "Dhana", ne: "धन", aboutEn: "Wealth, family, speech, and the right eye.", aboutNe: "धन, परिवार, वाणी र दाहिने आँखा।" },
  { en: "Bhratri", ne: "भ्रातृ", aboutEn: "Younger siblings, courage, and the ears.", aboutNe: "भाइबहिनी, साहस र कान।" },
  { en: "Sukha", ne: "सुहृत्/सुख", aboutEn: "Happiness, mother, house, land, and vehicles.", aboutNe: "सुख, आमा, घर, जग्गा र सवारी।" },
  { en: "Putra", ne: "पुत्र", aboutEn: "Children, intellect, and education.", aboutNe: "सन्तान, बुद्धि र शिक्षा।" },
  { en: "Ripu", ne: "रिपु", aboutEn: "Enemies, disease, and debt.", aboutNe: "शत्रु, रोग र ऋण।" },
  { en: "Kalatra", ne: "स्त्री/कलत्र", aboutEn: "Spouse, marriage, and partnership.", aboutNe: "जीवनसाथी, विवाह र साझेदारी।" },
  { en: "Ayu", ne: "मृत्यु/आयु", aboutEn: "Longevity, sudden events, and obstacles.", aboutNe: "आयु, अचानक घटना र बाधा।" },
  { en: "Dharma", ne: "धर्म", aboutEn: "Fortune, dharma, pilgrimage, and the guru.", aboutNe: "भाग्य, धर्म, तीर्थ र गुरु।" },
  { en: "Karma", ne: "कर्म", aboutEn: "Father, career, status, and rajyoga.", aboutNe: "बुबा, पेशा, प्रतिष्ठा र राजयोग।" },
  { en: "Aya", ne: "आय", aboutEn: "Income, gains, and elder siblings.", aboutNe: "आम्दानी, लाभ र दाजुदिदी।" },
  { en: "Vyaya", ne: "व्यय", aboutEn: "Expenses, loss, foreign lands, and the left eye.", aboutNe: "खर्च, हानि, विदेश र देब्रे आँखा।" },
];

function moonLon(date: Date) {
  return grahaPositions(date).find((item) => item.id === "chandra")?.sidereal ?? 0;
}

function findCrossing(start: Date, direction: 1 | -1, nak: number) {
  let cursor = start;
  for (let step = 0; step < 80; step += 1) {
    const next = new Date(cursor.getTime() + direction * 60 * 60 * 1000);
    if (nakshatraIndex(moonLon(next)) !== nak) {
      let lo = cursor.getTime();
      let hi = next.getTime();
      for (let i = 0; i < 24; i += 1) {
        const mid = (lo + hi) / 2;
        if (nakshatraIndex(moonLon(new Date(mid))) === nak) lo = mid;
        else hi = mid;
      }
      return new Date(direction === 1 ? hi : lo);
    }
    cursor = next;
  }
  return start;
}

export function ghatiLabel(ms: number) {
  const totalPala = Math.max(0, ms) / 60000 * 2.5;
  const ghati = Math.floor(totalPala / 60);
  const pala = totalPala - ghati * 60;
  return { ghati, pala, text: `${ghati} ghati ${pala.toFixed(1)} pala`, textNe: `${ghati} घटी ${pala.toFixed(1)} पला` };
}

function addYears(start: Date, years: number) {
  return new Date(start.getTime() + years * YEAR_MS);
}

function iso(date: Date) {
  return date.toISOString().slice(0, 10);
}

function navamshaRashi(rashi: number, degree: number) {
  const part = Math.min(8, Math.floor(degree / (30 / 9)));
  const start = [0, 4, 8].includes(rashi) ? 0 : [1, 5, 9].includes(rashi) ? 9 : [2, 6, 10].includes(rashi) ? 6 : 3;
  return (start + part) % 12;
}

function vargaOf(syllable: string) {
  const first = syllable[0] ?? "";
  if ("अआइईउऊएऐओऔअंअः".includes(first) || first === "अ") return { en: "Garuda", ne: "गरुड", index: 0 };
  if ("कखगघङ".includes(first)) return { en: "Cat", ne: "बिरालो", index: 1 };
  if ("चछजझञ".includes(first)) return { en: "Lion", ne: "सिंह", index: 2 };
  if ("टठडढण".includes(first)) return { en: "Dog", ne: "कुकुर", index: 3 };
  if ("तथदधन".includes(first)) return { en: "Snake", ne: "सर्प", index: 4 };
  if ("पफबभम".includes(first)) return { en: "Mouse", ne: "मुसा", index: 5 };
  if ("यरलव".includes(first)) return { en: "Deer", ne: "मृग", index: 6 };
  return { en: "Sheep", ne: "भेडा", index: 7 };
}

function dignity(id: string, rashi: number) {
  if (EXALT[id]?.includes(rashi)) return { en: "Exalted", ne: "उच्च" };
  if (DEBIL[id]?.includes(rashi)) return { en: "Debilitated", ne: "नीच" };
  if (OWN[id]?.includes(rashi)) return { en: "Own sign", ne: "स्वगृही" };
  return { en: "Neutral", ne: "सम" };
}

export function buildSaralReport(input: {
  date: string;
  time: string;
  when: Date;
  place: Place;
  lagnaRashi: number;
  lagnaDegree: number;
  moonSidereal: number;
  positions: { id: string; rashi: number; degree: number; house: number; retrograde: boolean; sidereal: number }[];
}) {
  const bs = adToBs(input.date);
  const shaka = bs.year - 135;
  const sun = input.positions.find((item) => item.id === "surya");
  const moon = input.positions.find((item) => item.id === "chandra");
  if (!sun || !moon) throw new Error("Luminaries missing");
  const ayana = [9, 10, 11, 0, 1, 2].includes(sun.rashi)
    ? { en: "Uttarayana", ne: "उत्तरायण" }
    : { en: "Dakshinayana", ne: "दक्षिणायन" };

  const sunrise = sunriseAt(input.place, input.date);
  const sunset = sunsetAt(input.place, input.date);
  let dayBirth = input.when >= sunrise && input.when < sunset;
  let sunriseRef = sunrise;
  let sunsetRef = sunset;
  if (input.when < sunrise) {
    const prev = addDays(input.date, -1);
    sunriseRef = sunriseAt(input.place, prev);
    sunsetRef = sunsetAt(input.place, prev);
    dayBirth = false;
  }
  const dinaman = ghatiLabel(sunsetRef.getTime() - sunriseRef.getTime());
  const ratrau = dayBirth ? null : ghatiLabel(input.when.getTime() - sunsetRef.getTime());
  const pratodaya = dayBirth
    ? ghatiLabel(input.when.getTime() - sunrise.getTime())
    : ghatiLabel(sunsetRef.getTime() - sunriseRef.getTime() + (input.when.getTime() - sunsetRef.getTime()));

  const nak = nakshatraIndex(input.moonSidereal);
  const pada = padaIndex(input.moonSidereal);
  const nakStart = findCrossing(input.when, -1, nak);
  const nakEnd = findCrossing(input.when, 1, nak);
  const bhabhoga = ghatiLabel(nakEnd.getTime() - nakStart.getTime());
  const bhukta = ghatiLabel(input.when.getTime() - nakStart.getTime());
  const bhogya = ghatiLabel(nakEnd.getTime() - input.when.getTime());
  const bhogyaFraction = bhabhoga.ghati * 60 + bhabhoga.pala > 0
    ? (bhogya.ghati * 60 + bhogya.pala) / (bhabhoga.ghati * 60 + bhabhoga.pala)
    : 0;
  const syllable = HODA_NE[nak][pada];
  const varga = vargaOf(syllable);

  const grahas = input.positions.map((graha) => {
    const sameSign = graha.id !== "surya" && graha.rashi === sun.rashi;
    const close = graha.id !== "surya" && Math.abs(graha.sidereal - sun.sidereal) < 8;
    return {
      id: graha.id,
      nameEn: GRAHA_EN[graha.id],
      nameNe: GRAHA_NE[graha.id],
      rashiEn: RASHIS[graha.rashi].en,
      rashiNe: RASHIS[graha.rashi].ne,
      degree: graha.degree,
      house: graha.house,
      dignity: dignity(graha.id, graha.rashi),
      combust: sameSign || close,
      retrograde: graha.retrograde || graha.id === "rahu" || graha.id === "ketu",
      benefic: ["guru", "shukra", "chandra", "budha"].includes(graha.id),
      gender: ["shukra", "chandra", "budha"].includes(graha.id) ? { en: "Female", ne: "स्त्री" } : { en: "Male", ne: "पुरुष" },
      caste: ["guru", "shukra"].includes(graha.id)
        ? { en: "Brahmin", ne: "ब्राह्मण" }
        : ["mangal", "surya"].includes(graha.id)
          ? { en: "Kshatriya", ne: "क्षत्रिय" }
          : ["budha", "chandra"].includes(graha.id)
            ? { en: "Vaishya", ne: "वैश्य" }
            : { en: "Shudra", ne: "शूद्र" },
      direction: ({ surya: "East", shukra: "South-east", mangal: "South", rahu: "South-west", shani: "West", chandra: "North-west", budha: "North", guru: "North-east", ketu: "—" } as Record<string, string>)[graha.id],
      navamsha: navamshaRashi(graha.rashi, graha.degree),
      drekkana: Math.floor(graha.degree / 10) + 1,
      hora: (() => {
        const odd = graha.rashi % 2 === 0;
        const firstHalf = graha.degree < 15;
        const sunHora = odd ? firstHalf : !firstHalf;
        return sunHora ? { en: "Sun hora", ne: "सूर्य होरा" } : { en: "Moon hora", ne: "चन्द्र होरा" };
      })(),
    };
  });

  const nak1 = nak + 1;
  const tribRemainder = (nak1 + 7) % 9;
  const tribIndex = (tribRemainder === 0 ? 9 : tribRemainder) - 1;
  const tribStart = TRIBHAGI[tribIndex];
  const tribBalance = tribStart.years * bhogyaFraction;
  const tribhagi = [];
  let cursor = new Date(input.when.getTime() - (tribStart.years - tribBalance) * YEAR_MS);
  for (let i = 0; i < 9; i += 1) {
    const row = TRIBHAGI[(tribIndex + i) % 9];
    const end = addYears(cursor, row.years);
    tribhagi.push({ lord: row.id, start: iso(cursor), end: iso(end), years: row.years });
    cursor = end;
  }

  const yogRemainder = (nak1 + 3) % 8;
  const yogIndex = (yogRemainder === 0 ? 8 : yogRemainder) - 1;
  const yogStart = YOGINI[yogIndex];
  const yogBalance = yogStart.years * bhogyaFraction;
  const yogini = [];
  cursor = new Date(input.when.getTime() - (yogStart.years - yogBalance) * YEAR_MS);
  for (let cycle = 0; cycle < 2; cycle += 1) {
    for (let i = 0; i < 8; i += 1) {
      const row = YOGINI[(yogIndex + i) % 8];
      const end = addYears(cursor, row.years);
      yogini.push({ ...row, start: iso(cursor), end: iso(end) });
      cursor = end;
    }
  }

  const vimLord = NAKSHATRAS[nak].lord;
  const vimIndex = VIM.findIndex((row) => row.id === vimLord);
  const vimBalance = VIM[vimIndex].years * bhogyaFraction;
  const vimshottari = [];
  cursor = new Date(input.when.getTime() - (VIM[vimIndex].years - vimBalance) * YEAR_MS);
  for (let i = 0; i < 9; i += 1) {
    const maha = VIM[(vimIndex + i) % 9];
    const mahaEnd = addYears(cursor, maha.years);
    const antars = [];
    let antarCursor = cursor;
    for (let j = 0; j < 9; j += 1) {
      const antar = VIM[(vimIndex + i + j) % 9];
      const product = antar.years * maha.multiplier;
      const years = Math.floor(product / 360);
      const rem = product % 360;
      const months = Math.floor(rem / 30);
      const days = rem % 30;
      const spanYears = years + months / 12 + days / 365.25636;
      const antarEnd = addYears(antarCursor, spanYears);
      antars.push({ lord: antar.id, start: iso(antarCursor), end: iso(antarEnd), years, months, days });
      antarCursor = antarEnd;
    }
    vimshottari.push({ lord: maha.id, start: iso(cursor), end: iso(mahaEnd), years: maha.years, antardashas: antars });
    cursor = mahaEnd;
  }

  const now = new Date();
  const currentTrib = tribhagi.find((row) => now >= new Date(row.start) && now < new Date(row.end)) ?? tribhagi[0];
  const currentYog = yogini.find((row) => now >= new Date(row.start) && now < new Date(row.end)) ?? yogini[0];
  const currentVim = vimshottari.find((row) => now >= new Date(row.start) && now < new Date(row.end)) ?? vimshottari[0];

  const kendra = [1, 4, 7, 10];
  const beneficsInKendra = grahas.filter((graha) => graha.benefic && kendra.includes(graha.house));
  const maleficsUpachaya = grahas.filter((graha) => !graha.benefic && [3, 6, 11].includes(graha.house));
  const ownCount = grahas.filter((graha) => graha.dignity.en === "Own sign").length;
  const exaltCount = grahas.filter((graha) => graha.dignity.en === "Exalted").length;
  const debilCount = grahas.filter((graha) => graha.dignity.en === "Debilitated").length;
  const combustCount = grahas.filter((graha) => graha.combust).length;

  const today = grahaPositions(now);
  const moonRashi = moon.rashi;
  const transit = (id: string) => today.find((item) => item.id === id);
  const shaniHouse = houseFrom(moonRashi, transit("shani")?.rashi ?? 0);
  const sade = shaniHouse === 12 ? "rising" : shaniHouse === 1 ? "peak" : shaniHouse === 2 ? "setting" : null;

  let moola = { en: "No Moola or Ashlesha birth nakshatra dosha.", ne: "मूल वा अश्लेषा जन्म नक्षत्र दोष छैन।" };
  if (nak === 18) {
    const notes = [
      { en: "Pada 1 harms the father. Shanti is compulsory.", ne: "चरण १ ले पितालाई हानि गर्छ। शान्ति अनिवार्य।" },
      { en: "Pada 2 harms the mother. Shanti is compulsory.", ne: "चरण २ ले मातालाई हानि गर्छ। शान्ति अनिवार्य।" },
      { en: "Pada 3 brings financial loss. Shanti is advised.", ne: "चरण ३ ले धनहानि गर्छ। शान्ति सल्लाह दिइन्छ।" },
      { en: "Pada 4 is auspicious.", ne: "चरण ४ शुभ छ।" },
    ];
    moola = notes[pada];
  } else if (nak === 8) {
    const notes = [
      { en: "Pada 1 is auspicious.", ne: "चरण १ शुभ छ।" },
      { en: "Pada 2 brings financial loss.", ne: "चरण २ ले धनहानि गर्छ।" },
      { en: "Pada 3 harms the mother.", ne: "चरण ३ ले मातालाई हानि गर्छ।" },
      { en: "Pada 4 harms the father.", ne: "चरण ४ ले पितालाई हानि गर्छ।" },
    ];
    moola = notes[pada];
  }

  const houseLord = (house: number) => {
    const rashi = (input.lagnaRashi + house - 1) % 12;
    return LORDS[rashi];
  };
  const rashiCaste = (rashi: number) => {
    if ([11, 7, 3].includes(rashi)) return { en: "Brahmin", ne: "ब्राह्मण" };
    if ([0, 4, 8].includes(rashi)) return { en: "Kshatriya", ne: "क्षत्रिय" };
    if ([2, 6, 10].includes(rashi)) return { en: "Shudra", ne: "शूद्र" };
    return { en: "Vaishya", ne: "वैश्य" };
  };

  return {
    ad: input.date,
    bs: formatBs(bs, "en"),
    bsNe: formatBs(bs, "ne"),
    shaka,
    kaliyuga: shaka + 3179,
    ayana,
    monthRashi: RASHIS[MONTH_RASHI[bs.month - 1]],
    dayBirth,
    dinaman,
    pratodaya,
    ratrau,
    nakshatra: NAKSHATRAS[nak],
    pada: pada + 1,
    syllable,
    bhukta,
    bhogya,
    bhabhoga,
    varga,
    loho: ["मुषा", "गाई", "बाघ", "बिरालो", "गरुड", "सर्प", "घोडा", "भेडा", "वानर", "चरा", "कुकुर", "सुगुर"],
    lagnaNavamsha: navamshaRashi(input.lagnaRashi, input.lagnaDegree),
    lagnaDrekkana: Math.floor(input.lagnaDegree / 10) + 1,
    lagnaHora: (() => {
      const odd = input.lagnaRashi % 2 === 0;
      const sunHora = odd ? input.lagnaDegree < 15 : input.lagnaDegree >= 15;
      return sunHora ? { en: "Sun hora", ne: "सूर्य होरा" } : { en: "Moon hora", ne: "चन्द्र होरा" };
    })(),
    grahas,
    japa: [
      { id: "ganesh", en: "Ganesh", ne: "गणेश", count: 1000 },
      { id: "surya", en: "Sun", ne: "सूर्य", count: 7000 },
      { id: "chandra", en: "Moon", ne: "चन्द्र", count: 11000 },
      { id: "mangal", en: "Mars", ne: "मंगल", count: 10000 },
      { id: "budha", en: "Mercury", ne: "बुध", count: 8000 },
      { id: "guru", en: "Jupiter", ne: "गुरु", count: 19000 },
      { id: "shukra", en: "Venus", ne: "शुक्र", count: 16000 },
      { id: "shani", en: "Saturn", ne: "शनि", count: 23000 },
      { id: "rahu", en: "Rahu", ne: "राहु", count: 18000 },
      { id: "ketu", en: "Ketu", ne: "केतु", count: 17000 },
    ],
    tribhagi,
    tribBalance,
    currentTrib,
    yogini,
    yogBalance,
    currentYog,
    vimshottari,
    vimBalance,
    currentVim,
    bhavas: BHAVA.map((bhava, index) => ({
      ...bhava,
      lord: houseLord(index + 1),
      occupants: grahas.filter((graha) => graha.house === index + 1).map((graha) => graha.id),
    })),
    lagnaCaste: rashiCaste(input.lagnaRashi),
    moonCaste: rashiCaste(moon.rashi),
    highlights: {
      beneficsInKendra: beneficsInKendra.map((graha) => graha.id),
      noBeneficInKendra: beneficsInKendra.length === 0,
      maleficsUpachaya: maleficsUpachaya.map((graha) => graha.id),
      ownCount,
      exaltCount,
      debilCount,
      combustCount,
      fifthLord: houseLord(5),
      seventhLord: houseLord(7),
      eighthLord: houseLord(8),
      twelfthLord: houseLord(12),
      thirdLord: houseLord(3),
    },
    moola,
    gochar: {
      sadeSati: sade,
      dhaiya: shaniHouse === 8,
      sunHouse: houseFrom(moonRashi, transit("surya")?.rashi ?? 0),
      guruHouse: houseFrom(moonRashi, transit("guru")?.rashi ?? 0),
      moonHouse: houseFrom(moonRashi, transit("chandra")?.rashi ?? 0),
      shaniHouse,
    },
  };
}
