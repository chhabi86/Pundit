import { birthPlaceFromId } from "./birth-place";
import { computeKundli } from "./jyotish/chart";
import { dignityOf, GRAHA_LABEL, type Dignity, type GrahaId } from "./jyotish/chat-analysis";
import { NAKSHATRAS, nakshatraIndex, padaIndex } from "./jyotish/constants";
import { aspectsFrom } from "./jyotish/ephemeris";
import { currentGochar } from "./jyotish/gochar";
import { drekkanaSign, navamshaSign } from "./jyotish/varga";
import { RASHIS } from "./rashis";

const SIGN_LORD = ["mangal", "shukra", "budha", "chandra", "surya", "budha", "shukra", "mangal", "guru", "shani", "shani", "guru"];

/** BPHS ch. 3 vv. 51-54. Applied only when the graha is not already exalted or debilitated. */
const MOOLA: Record<string, { sign: number; from: number; to: number }> = {
  surya: { sign: 4, from: 0, to: 20 },
  chandra: { sign: 1, from: 3, to: 30 },
  mangal: { sign: 0, from: 0, to: 12 },
  budha: { sign: 5, from: 15, to: 20 },
  guru: { sign: 8, from: 0, to: 10 },
  shukra: { sign: 6, from: 0, to: 15 },
  shani: { sign: 10, from: 0, to: 20 },
};

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function dignityFor(id: GrahaId, sign: number, degree: number): Dignity {
  const base = dignityOf(id, sign);
  const band = MOOLA[id];
  if (base === "swa" && band && band.sign === sign && degree >= band.from && degree < band.to) return "moolatrikona";
  return base;
}

function chartHouses(rows: { houseEn: string; rashiEn: string; planetsEn: string[] }[] | undefined) {
  return (rows ?? []).map((row) => ({ house: Number(row.houseEn), sign: row.rashiEn, grahas: row.planetsEn }));
}

export function buildChatKundali(date: string, time: string, placeId: string) {
  const place = birthPlaceFromId(placeId, date, time);
  if (!place) throw new Error("Choose a listed birthplace.");
  const chart = computeKundli({
    date,
    time,
    latitude: place.latitude,
    longitude: place.longitude,
    utcOffsetMinutes: place.utcOffsetMinutes,
    place: place.place,
  });
  const lagnaSign = RASHIS.findIndex((rashi) => rashi.id === chart.lagnaRashi.id);
  const moon = chart.positions.find((item) => item.id === "chandra");
  if (!moon) throw new Error("Moon missing");
  const lagnaNak = nakshatraIndex(chart.lagna);
  const grahas = chart.positions.map((graha) => {
    const nak = nakshatraIndex(graha.sidereal);
    const saral = chart.saral?.grahas.find((item) => item.id === graha.id);
    const dignity = dignityFor(graha.id as GrahaId, graha.rashi, graha.degree);
    const lordships = SIGN_LORD.flatMap((lord, index) => lord === graha.id ? [((index - lagnaSign + 12) % 12) + 1] : []);
    return {
      id: graha.id,
      name: GRAHA_LABEL[graha.id as GrahaId]?.en ?? graha.nameEn,
      sign: graha.rashiEn,
      degree: round(graha.degree),
      house: graha.house,
      moonHouse: ((graha.rashi - moon.rashi + 12) % 12) + 1,
      nakshatra: NAKSHATRAS[nak].en,
      pada: padaIndex(graha.sidereal) + 1,
      retrograde: graha.retrograde,
      combust: Boolean(saral?.combust),
      dignity,
      lordships,
      navamsha: RASHIS[navamshaSign(graha.rashi, graha.degree)].en,
      drekkana: RASHIS[drekkanaSign(graha.rashi, graha.degree)].en,
    };
  });
  const houses = Array.from({ length: 12 }, (_, index) => {
    const house = index + 1;
    const sign = (lagnaSign + index) % 12;
    const lord = SIGN_LORD[sign];
    const lordGraha = grahas.find((item) => item.id === lord);
    return {
      house,
      sign: RASHIS[sign].en,
      lord,
      occupants: grahas.filter((item) => item.house === house).map((item) => item.id),
      lordSign: lordGraha?.sign ?? "",
      lordHouse: lordGraha?.house ?? 0,
    };
  });
  const aspects = grahas.map((graha) => {
    const fromSign = RASHIS.findIndex((rashi) => rashi.en === graha.sign);
    const seen = aspectsFrom(graha.id as GrahaId).map((step) => (fromSign + step - 1) % 12);
    return {
      from: graha.id,
      houses: aspectsFrom(graha.id as GrahaId),
      grahas: grahas.filter((other) => other.id !== graha.id && seen.includes(RASHIS.findIndex((rashi) => rashi.en === other.sign))).map((other) => other.id),
    };
  });
  const china = chart.china;
  const currentAntar = chart.dasha.currentAntardasha;
  return {
    birth: {
      date,
      time,
      place: place.label,
      timeZone: place.place.timeZone,
      utcOffsetMinutes: place.utcOffsetMinutes,
      ayanamsa: round(chart.ayanamsa),
      houseSystem: chart.houseSystem,
    },
    lagna: {
      sign: chart.lagnaRashi.en,
      degree: round(chart.lagnaDegree),
      nakshatra: NAKSHATRAS[lagnaNak].en,
      pada: padaIndex(chart.lagna) + 1,
      navamsha: china?.navamshaEn ?? RASHIS[navamshaSign(lagnaSign, chart.lagnaDegree)].en,
      drekkana: china ? RASHIS[drekkanaSign(lagnaSign, chart.lagnaDegree)].en : RASHIS[drekkanaSign(lagnaSign, chart.lagnaDegree)].en,
    },
    grahas,
    houses,
    aspects,
    conjunctions: [...new Set(grahas.map((graha) => graha.sign))].flatMap((sign) => {
      const together = grahas.filter((graha) => graha.sign === sign).map((graha) => graha.id);
      return together.length > 1 ? [{ sign, grahas: together }] : [];
    }),
    gochar: currentGochar(lagnaSign, moon.rashi),
    yogas: chart.saral ? {
      beneficsInKendra: chart.saral.highlights.beneficsInKendra,
      maleficsInUpachaya: chart.saral.highlights.maleficsUpachaya,
      ownSign: chart.saral.highlights.ownCount,
      exalted: chart.saral.highlights.exaltCount,
      debilitated: chart.saral.highlights.debilCount,
      combust: chart.saral.highlights.combustCount,
      note: "Only these chart indicators are computed. Named yogas that are not listed here were not calculated.",
    } : null,
    charts: {
      lagna: chartHouses(china?.lagnaChart),
      rashi: chartHouses(china?.moonChart),
      drekkana: chartHouses(china?.drekkanaChart),
      navamsha: chartHouses(china?.navamshaChart),
    },
    cheena: china ? {
      tithi: china.birthTithiEn,
      nakshatra: china.birthNakshatraEn,
      yoga: china.birthYogaEn,
      karana: china.birthKaranaEn,
      gana: china.ganaEn,
      nadi: china.nadiEn,
      yoni: china.yoniEn,
      varna: china.varnaEn,
      vara: china.varaEn,
      moonSign: china.moonRashiEn,
    } : null,
    dasha: {
      system: "Vimshottari",
      birthLord: chart.dasha.birthLord,
      balanceYears: round(chart.dasha.balanceYears),
      mahadashas: chart.dasha.timeline,
      currentMahadasha: chart.dasha.currentMahadasha,
      antardashas: chart.dasha.antardashas,
      currentAntardasha: currentAntar,
      currentPratyantar: chart.dasha.currentPratyantar,
    },
  };
}
