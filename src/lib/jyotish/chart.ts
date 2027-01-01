import { GRAHA_EN, NAKSHATRAS, PADA_SYLLABLES, PADA_SYLLABLES_NE, nakshatraIndex, padaIndex } from "./constants";
import { vimshottari } from "./dasha";
import { grahaPositions, lagnaSidereal, lahiriAyanamsa, sunriseAt } from "./ephemeris";
import { currentGochar } from "./gochar";
import { dayLagnaTable, jyotihSaraLagna, lagnaBoundary, type LagnaWorking } from "./jyotih-sara-lagna";
import { addDays, localToUtc as zonedLocalToUtc } from "../localtime";
import { RASHIS } from "../rashis";
import type { Place } from "../places";
import { buildSaralReport } from "./saral-kundli";
import { buildChina } from "./china";

export type BirthInput = {
  date: string;
  time: string;
  latitude: number;
  longitude: number;
  utcOffsetMinutes: number;
  place?: Place;
};

export function localToUtc(date: string, time: string, utcOffsetMinutes: number): Date {
  const sign = utcOffsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(utcOffsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return new Date(`${date}T${time}:00${sign}${hh}:${mm}`);
}

export function computeKundli(input: BirthInput) {
  const when = input.place
    ? zonedLocalToUtc(input.date, input.time, input.place.timeZone)
    : localToUtc(input.date, input.time, input.utcOffsetMinutes);
  if (Number.isNaN(when.getTime())) throw new Error("Invalid birth moment");
  const working: LagnaWorking | null = input.place ? jyotihSaraLagna(when, input.place, input.date) : null;
  const lagna = working ? working.lagna : lagnaSidereal(when, input.latitude, input.longitude);
  const lagnaRashi = Math.floor(lagna / 30);
  const positions = grahaPositions(when).map((graha) => ({
    ...graha,
    house: ((graha.rashi - lagnaRashi + 12) % 12) + 1,
    rashiRoman: RASHIS[graha.rashi].roman,
    rashiNe: RASHIS[graha.rashi].ne,
    rashiEn: RASHIS[graha.rashi].en,
    nameEn: GRAHA_EN[graha.id],
  }));
  const moon = positions.find((item) => item.id === "chandra");
  if (!moon) throw new Error("Moon missing");
  const nak = nakshatraIndex(moon.sidereal);
  const pada = padaIndex(moon.sidereal);
  const dasha = vimshottari(moon.sidereal, when);
  const saral = input.place
    ? buildSaralReport({
        date: input.date,
        time: input.time,
        when,
        place: input.place,
        lagnaRashi,
        lagnaDegree: lagna % 30,
        moonSidereal: moon.sidereal,
        positions,
        dasha,
      })
    : null;
  const china =
    input.place && saral
      ? buildChina({
          date: input.date,
          time: input.time,
          when,
          place: input.place,
          lagnaRashi,
          lagnaDegree: lagna % 30,
          moonRashi: moon.rashi,
          moonSidereal: moon.sidereal,
          positions,
          saral,
        })
      : null;
  return {
    whenUtc: when.toISOString(),
    ayanamsa: lahiriAyanamsa(when),
    lagna,
    lagnaRashi: RASHIS[lagnaRashi],
    lagnaDegree: lagna % 30,
    exactLagna: working?.exactLagna ?? lagna,
    lagnaWorking: working,
    lagnaBoundary: working && input.place ? lagnaBoundary(when, input.place, lagna) : null,
    lagnaTable: working && input.place ? dayLagnaTable(input.place, when < sunriseAt(input.place, input.date) ? addDays(input.date, -1) : input.date, when) : [],
    moonNakshatra: NAKSHATRAS[nak],
    moonPada: pada + 1,
    moonSyllable: PADA_SYLLABLES[nak][pada],
    moonSyllableNe: PADA_SYLLABLES_NE[nak][pada],
    positions,
    dasha,
    gochar: currentGochar(lagnaRashi, moon.rashi),
    houseSystem: "whole-sign" as const,
    saral,
    china,
  };
}

export function kundliText(input: BirthInput, placeLabel: string): string {
  const chart = computeKundli(input);
  const lines = [
    "Sidereal kundli, Lahiri ayanamsa, whole-sign houses.",
    `Birth: ${input.date} ${input.time}, UTC offset ${input.utcOffsetMinutes} minutes. Place: ${placeLabel}.`,
    `Coordinates: ${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}.`,
    `Ayanamsa: ${chart.ayanamsa.toFixed(4)}°.`,
    `Lagna: ${chart.lagnaRashi.roman} (${chart.lagnaRashi.ne}) ${chart.lagnaDegree.toFixed(2)}°.`,
    `Moon nakshatra: ${chart.moonNakshatra.en}, pada ${chart.moonPada}, namakshar ${chart.moonSyllable}.`,
    "",
    "Graha positions:",
    ...chart.positions.map(
      (graha) =>
        `${graha.nameEn}: ${graha.rashiRoman} ${graha.degree.toFixed(2)}°, house ${graha.house}${graha.retrograde ? ", retrograde" : ""}`,
    ),
    "",
    `Vimshottari at birth begins with ${chart.dasha.birthLord}, balance ${chart.dasha.balanceYears.toFixed(2)} years.`,
    `Current mahadasha: ${chart.dasha.currentMahadasha.lord} (${chart.dasha.currentMahadasha.start} to ${chart.dasha.currentMahadasha.end}).`,
    `Current antardasha: ${chart.dasha.currentAntardasha.lord} (${chart.dasha.currentAntardasha.start} to ${chart.dasha.currentAntardasha.end}).`,
    "Dasha year length: 365.25636 days. This is a calculated aid for the astrologer, not a finished reading.",
  ];
  return lines.join("\n");
}
