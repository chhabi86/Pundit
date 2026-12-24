import { RASHIS, type RashiId } from "../rashis";
import {
  GOCHAR_GOOD,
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

export const RASHIFAL_ENGINE = "siddhanta-lahiri-v5";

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

function favorable(id: string, house: number) {
  return GOCHAR_GOOD[id]?.includes(house) ?? false;
}

function grahaName(id: string, lang: "en" | "ne") {
  return lang === "ne" ? GRAHA_NE[id] : GRAHA_EN[id];
}

function houseOf(positions: GrahaPosition[], id: string, fromRashi: number) {
  const graha = positions.find((item) => item.id === id);
  if (!graha) throw new Error(`Missing ${id}`);
  return houseFrom(fromRashi, graha.rashi);
}

function influenceLine(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne") {
  const moonHouse = houseOf(positions, "chandra", fromRashi);
  const keys = ["guru", "shani", "mangal", "budha"] as const;
  const bits = keys.map((id) => {
    const graha = positions.find((item) => item.id === id);
    const house = houseOf(positions, id, fromRashi);
    const retro = graha?.retrograde ? (lang === "ne" ? " वक्री" : " vakri") : "";
    return `${grahaName(id, lang)} ${house}${retro}`;
  });
  if (lang === "ne") {
    return `आजको ग्रह गोचर: चन्द्र भाव ${moonHouse}; ${bits.join(", ")}।`;
  }
  return `Today's Graha Influence: Moon house ${moonHouse}; ${bits.join(", ")}.`;
}

function chartBasis(positions: GrahaPosition[], lagna: number, lang: "en" | "ne") {
  const lagnaRashi = RASHIS[Math.floor(lagna / 30)];
  const lagnaName = lang === "ne" ? lagnaRashi.ne : lagnaRashi.roman;
  const rows = ORDER.map((id) => {
    const graha = positions.find((item) => item.id === id);
    if (!graha) return "";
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
  const moon = positions.find((item) => item.id === "chandra");
  if (!moon) throw new Error("Moon position missing");
  const lagna = lagnaSidereal(sunrise, place.latitude, place.longitude);
  const panchang = panchangForDay(day, place);
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  const color = WEEKDAY_COLOR[weekday] ?? WEEKDAY_COLOR[0];
  const moonNak = nakshatraIndex(moon.sidereal);

  const entries = RASHIS.map((rashi, index) => {
    const houses = Object.fromEntries(ORDER.map((id) => [id, houseOf(positions, id, index)])) as Record<(typeof ORDER)[number], number>;
    const moonHouse = houses.chandra;
    const chandrashtama = moonHouse === 8;
    const lucky = ((moonNak + index) % 9) + 1;
    const syllables = namaksharForRashi(index).join(", ");
    const influenceEn = influenceLine(positions, index, "en");
    const influenceNe = influenceLine(positions, index, "ne");

    const careerGood = favorable("surya", houses.surya) || favorable("shani", houses.shani) || houses.surya === 10 || houses.guru === 10;
    const moneyGood = houses.guru === 2 || houses.guru === 11 || houses.shukra === 2 || houses.shukra === 11 || moonHouse === 11;
    const loveGood = favorable("shukra", houses.shukra) || houses.chandra === 7 || houses.guru === 7;
    const healthCare = chandrashtama || houses.mangal === 6 || houses.shani === 6 || houses.mangal === 8;

    const retro = positions.filter((item) => item.retrograde && item.id !== "rahu" && item.id !== "ketu" && !favorable(item.id, houseOf(positions, item.id, index)));

    const bodyEn = [
      chandrashtama
        ? `Chandrashtama: the Moon is at ${moon.degree.toFixed(2)}° ${RASHIS[moon.rashi].roman}, ${NAKSHATRAS[moonNak].en}, the 8th from ${rashi.roman}. Keep travel, speech, and new commitments restrained.`
        : `The Moon is at ${moon.degree.toFixed(2)}° ${RASHIS[moon.rashi].roman}, ${NAKSHATRAS[moonNak].en}, house ${moonHouse} from ${rashi.roman}. ${favorable("chandra", moonHouse) ? "Chandra gochar is favourable for steady work." : "Chandra gochar asks for caution before you commit."}`,
      `Career: Surya is in house ${houses.surya} and Shani in house ${houses.shani} from ${rashi.roman}. ${careerGood ? "Work already underway can move if you stay specific." : "Do not force a new role today; finish the duty in front of you."}`,
      `Finance: Guru is in house ${houses.guru} and Shukra in house ${houses.shukra}. ${moneyGood ? "Gains are more likely from completed agreements than from speculation." : "Review expenses twice and avoid lending what you cannot spare."}`,
      `Relationships: Shukra's transit house is ${houses.shukra} and the Moon's is ${moonHouse}. ${loveGood ? "A calm, practical kindness will be received well." : "Listen fully before answering; do not turn a small slight into a contest."}`,
      `Health: Mangal is in house ${houses.mangal} and Shani in house ${houses.shani}. ${healthCare ? "Protect sleep, and do not push through pain or haste." : "Regular meals and a short walk will keep the day steady."}`,
      `Lucky colour ${color.en}, lucky number ${lucky}.`,
      retro.length > 0
        ? `Caution: ${retro.map((item) => GRAHA_EN[item.id]).join(", ")} ${retro.length === 1 ? "is" : "are"} retrograde and not in a favourable house from this rashi.`
        : houses.rahu === 8 || houses.ketu === 8
          ? "Caution: Rahu or Ketu occupies the 8th from this rashi, so avoid hidden risks and unclear papers."
          : "No extra caution beyond the Moon's house is required if you keep promises small and clear.",
    ].join(" ");

    const bodyNe = [
      chandrashtama
        ? `चन्द्राष्टम: चन्द्र ${moon.degree.toFixed(2)}° ${RASHIS[moon.rashi].ne}, ${NAKSHATRAS[moonNak].ne}, ${rashi.ne}बाट आठौं। यात्रा, बोली र नयाँ प्रतिबद्धतामा संयम राख्नुहोस्।`
        : `चन्द्र ${moon.degree.toFixed(2)}° ${RASHIS[moon.rashi].ne}, ${NAKSHATRAS[moonNak].ne}, ${rashi.ne}बाट भाव ${moonHouse}। ${favorable("chandra", moonHouse) ? "चन्द्र गोचर स्थिर कामका लागि अनुकूल छ।" : "चन्द्र गोचरले प्रतिबद्ध हुनुअघि सावधानी माग्छ।"}`,
      `करियर: ${rashi.ne}बाट सूर्य भाव ${houses.surya} र शनि भाव ${houses.shani} मा छन्। ${careerGood ? "काम स्पष्ट राखे सुरु भएको काम अघि बढ्न सक्छ।" : "आज नयाँ भूमिका नजिक्याउनुहोस्; अगाडिको कर्तव्य सक्नुहोस्।"}`,
      `धन: गुरु भाव ${houses.guru} र शुक्र भाव ${houses.shukra} मा छन्। ${moneyGood ? "सट्टाभन्दा पूरा भएको सहमतिबाट लाभ बढी सम्भव छ।" : "खर्च दुई पटक हेर्नुहोस् र नभ्याउने कुरा नदिनुहोस्।"}`,
      `सम्बन्ध: शुक्रको गोचर भाव ${houses.shukra} र चन्द्रको भाव ${moonHouse} हो। ${loveGood ? "शान्त र व्यावहारिक दया राम्ररी लिइनेछ।" : "उत्तर दिनुअघि पूरा सुन्नुहोस्; सानो चित्त दुखाइलाई होड नबनाउनुहोस्।"}`,
      `स्वास्थ्य: मंगल भाव ${houses.mangal} र शनि भाव ${houses.shani} मा छन्। ${healthCare ? "निद्रा जोगाउनुहोस्, पीडा वा हतारमा नदगुर्नुहोस्।" : "नियमित भोजन र छोटो हिँडाइले दिन स्थिर राख्छ।"}`,
      `शुभ रङ ${color.ne}, शुभ अङ्क ${lucky}।`,
      retro.length > 0
        ? `सावधानी: ${retro.map((item) => GRAHA_NE[item.id]).join(", ")} वक्री छन् र यस राशिबाट अनुकूल भावमा छैनन्।`
        : houses.rahu === 8 || houses.ketu === 8
          ? "सावधानी: राहु वा केतु यस राशिबाट आठौंमा छन्, लुकेको जोखिम र अस्पष्ट कागजबाट बच्नुहोस्।"
          : "वचन सानो र स्पष्ट राखे चन्द्रको भावबाहेक थप सावधानी चाहिँदैन।",
    ].join(" ");

    const basisEn = [
      `Sunrise ${place.city} ${panchang.sunriseNpt} ${place.timeZone}. Lahiri ayanamsa ${panchang.ayanamsa.toFixed(4)}°.`,
      chartBasis(positions, lagna, "en"),
      influenceEn,
      `Namakshar: ${syllables}.`,
    ].join(" ");
    const basisNe = [
      `${place.cityNe} सूर्योदय ${panchang.sunriseNpt} स्थानीय समय। लाहिरी अयनांश ${panchang.ayanamsa.toFixed(4)}°।`,
      chartBasis(positions, lagna, "ne"),
      influenceNe,
      `नामाक्षर: ${syllables}।`,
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
