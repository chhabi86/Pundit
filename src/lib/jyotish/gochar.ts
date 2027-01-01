import { grahaPositions } from "./ephemeris";
import { RASHIS } from "../rashis";

function round(value: number) {
  return Math.round(value * 100) / 100;
}

/** Today's sidereal transits, using the same Lahiri ayanamsa as the birth chart. */
export function currentGochar(lagnaSign: number, moonSign: number, on = new Date()) {
  const transits = grahaPositions(on);
  const shani = transits.find((item) => item.id === "shani");
  const shaniMoonHouse = shani ? ((shani.rashi - moonSign + 12) % 12) + 1 : 0;
  return {
    asOf: on.toISOString().slice(0, 10),
    grahas: transits.map((item) => ({
      id: item.id,
      sign: RASHIS[item.rashi].en,
      signNe: RASHIS[item.rashi].ne,
      degree: round(item.degree),
      houseFromLagna: ((item.rashi - lagnaSign + 12) % 12) + 1,
      houseFromMoon: ((item.rashi - moonSign + 12) % 12) + 1,
      retrograde: item.retrograde,
    })),
    sadeSati: shaniMoonHouse === 12 ? "rising" : shaniMoonHouse === 1 ? "peak" : shaniMoonHouse === 2 ? "setting" : null,
    dhaiya: shaniMoonHouse === 8,
  };
}
