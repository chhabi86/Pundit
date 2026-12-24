import { RASHIS, type RashiId } from "../rashis";
import {
  GOCHAR_GOOD,
  GRAHA_EN,
  GRAHA_NE,
  MOON_CAUTION,
  MOON_FAVORABLE,
  houseFrom,
  namaksharForRashi,
} from "./constants";
import type { Place } from "../places";
import { drishtiHouses, grahaPositions, sunriseAt, type GrahaPosition } from "./ephemeris";
import { panchangForDay, type Panchang } from "./panchang";

export const RASHIFAL_ENGINE = "siddhanta-lahiri-v3";

export type ComputedRashifal = {
  rashi: RashiId;
  body_en: string;
  body_ne: string;
  basis_en: string;
  basis_ne: string;
  namakshar: string;
};

function moonTone(house: number): "favorable" | "caution" | "chandrashtama" {
  if (house === 8) return "chandrashtama";
  if (MOON_FAVORABLE.includes(house)) return "favorable";
  if (MOON_CAUTION.includes(house)) return "caution";
  return "caution";
}

function grahaLine(positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne"): string {
  return positions
    .filter((item) => item.id !== "chandra")
    .map((item) => {
      const house = houseFrom(fromRashi, item.rashi);
      const good = GOCHAR_GOOD[item.id]?.includes(house);
      const name = lang === "ne" ? GRAHA_NE[item.id] : GRAHA_EN[item.id];
      const retro = item.retrograde ? (lang === "ne" ? ", वक्री" : ", retrograde") : "";
      const verdict = good ? (lang === "ne" ? "अनुकूल" : "favourable") : lang === "ne" ? "सावधानी" : "caution";
      return `${name} ${lang === "ne" ? "भाव" : "house"} ${house} (${verdict}${retro})`;
    })
    .join("; ");
}

function aspectNotes(positions: GrahaPosition[], moonRashi: number, lang: "en" | "ne"): string {
  const hits = positions
    .filter((item) => item.id !== "chandra" && drishtiHouses(item.rashi, moonRashi, item.id))
    .map((item) => (lang === "ne" ? GRAHA_NE[item.id] : GRAHA_EN[item.id]));
  if (hits.length === 0) {
    return lang === "ne" ? "चन्द्रमाथि कुनै ग्रहको पूर्ण दृष्टि छैन।" : "No graha casts a full aspect on the Moon.";
  }
  return lang === "ne" ? `चन्द्रमाथि दृष्टि: ${hits.join(", ")}।` : `Aspects on the Moon: ${hits.join(", ")}.`;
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
  const panchang = panchangForDay(day, place);

  const entries = RASHIS.map((rashi, index) => {
    const house = houseFrom(index, moon.rashi);
    const tone = moonTone(house);
    const syllables = namaksharForRashi(index).join(", ");
    const moonNameEn = RASHIS[moon.rashi].roman;
    const moonNameNe = RASHIS[moon.rashi].ne;

    let bodyEn: string;
    let bodyNe: string;
    if (tone === "chandrashtama") {
      bodyEn = `Chandrashtama: the Moon is transiting ${moonNameEn}, the 8th house from ${rashi.roman}. Classical Chandra gochar treats this as a day for restraint in travel, speech, and new commitments. Keep decisions small and reversible.`;
      bodyNe = `चन्द्राष्टम: चन्द्र ${moonNameNe} राशिमा छ, ${rashi.ne}बाट आठौं भाव। शास्त्रीय चन्द्र गोचरले यस दिन यात्रा, बोली र नयाँ प्रतिबद्धतामा संयम राख्न भन्छ। निर्णय साना र फर्काउन सकिने राख्नुहोस्।`;
    } else if (tone === "favorable") {
      bodyEn = `The Moon is in ${moonNameEn}, house ${house} from ${rashi.roman}. Chandra gochar counts houses 1, 3, 6, 7, 10 and 11 as favourable, so the day supports steady effort, meetings, and finishing work already begun.`;
      bodyNe = `चन्द्र ${moonNameNe} राशिमा छ, ${rashi.ne}बाट भाव ${house}। चन्द्र गोचरले १, ३, ६, ७, १० र ११ भावलाई अनुकूल मान्छ, त्यसैले आज स्थिर प्रयास, भेटघाट र सुरु भएको काम सक्न सहयोग मिल्छ।`;
    } else {
      bodyEn = `The Moon is in ${moonNameEn}, house ${house} from ${rashi.roman}. Chandra gochar treats houses 2, 4, 5, 9 and 12 as requiring caution. Avoid unnecessary expense, haste, and disputes; review before you commit.`;
      bodyNe = `चन्द्र ${moonNameNe} राशिमा छ, ${rashi.ne}बाट भाव ${house}। चन्द्र गोचरले २, ४, ५, ९ र १२ भावमा सावधानी माग्छ। अनावश्यक खर्च, हतार र विवादबाट बच्नुहोस्; प्रतिबद्ध हुनुअघि फेरि हेर्नुहोस्।`;
    }

    const support = positions.filter(
      (item) => item.id !== "chandra" && GOCHAR_GOOD[item.id]?.includes(houseFrom(index, item.rashi)),
    );
    const cautionGrahas = positions.filter(
      (item) => item.id !== "chandra" && !GOCHAR_GOOD[item.id]?.includes(houseFrom(index, item.rashi)),
    );
    const supportEn = support.map((item) => GRAHA_EN[item.id]).join(", ");
    const supportNe = support.map((item) => GRAHA_NE[item.id]).join(", ");
    if (support.length > 0) {
      bodyEn += ` Supporting transits from this rashi: ${supportEn}.`;
      bodyNe += ` यस राशिबाट सहयोगी गोचर: ${supportNe}।`;
    } else {
      bodyEn += " No other graha is in a classically favourable transit house from this rashi today.";
      bodyNe += " आज यस राशिबाट अन्य ग्रह शास्त्रीय अनुकूल गोचर भावमा छैनन्।";
    }
    const retro = cautionGrahas.filter((item) => item.retrograde && item.id !== "rahu" && item.id !== "ketu");
    if (retro.length > 0) {
      bodyEn += ` Retrograde and not in a favourable house from this rashi: ${retro.map((item) => GRAHA_EN[item.id]).join(", ")}.`;
      bodyNe += ` यस राशिबाट अनुकूल भावमा नभई वक्री: ${retro.map((item) => GRAHA_NE[item.id]).join(", ")}।`;
    }

    const basisEn = [
      `Sunrise ${place.city} ${panchang.sunriseNpt} ${place.timeZone}. Lahiri ayanamsa ${panchang.ayanamsa.toFixed(4)}°.`,
      `Moon sidereal ${moon.sidereal.toFixed(2)}° in ${moonNameEn}, house ${house} from ${rashi.roman}. Chandra gochar: ${tone === "favorable" ? "favourable" : tone}.`,
      `${grahaLine(positions, index, "en")}.`,
      aspectNotes(positions, moon.rashi, "en"),
      `Namakshar: ${syllables}.`,
    ].join(" ");

    const basisNe = [
      `${place.cityNe} सूर्योदय ${panchang.sunriseNpt} स्थानीय समय। लाहिरी अयनांश ${panchang.ayanamsa.toFixed(4)}°।`,
      `चन्द्र निरयण ${moon.sidereal.toFixed(2)}°, ${moonNameNe}, ${rashi.ne}बाट भाव ${house}। चन्द्र गोचर: ${tone === "chandrashtama" ? "चन्द्राष्टम" : tone === "favorable" ? "अनुकूल" : "सावधानी"}।`,
      `${grahaLine(positions, index, "ne")}।`,
      aspectNotes(positions, moon.rashi, "ne"),
      `नामाक्षर: ${syllables}।`,
    ].join(" ");

    return {
      rashi: rashi.id,
      body_en: bodyEn,
      body_ne: bodyNe,
      basis_en: basisEn,
      basis_ne: basisNe,
      namakshar: syllables,
    };
  });

  return { panchang, entries, positions };
}
