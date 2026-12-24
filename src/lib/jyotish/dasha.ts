import { NAKSHATRAS, nakshatraIndex } from "./constants";

const ORDER = ["ketu", "shukra", "surya", "chandra", "mangal", "rahu", "guru", "shani", "budha"] as const;
const YEARS: Record<(typeof ORDER)[number], number> = {
  ketu: 7,
  shukra: 20,
  surya: 6,
  chandra: 10,
  mangal: 7,
  rahu: 18,
  guru: 16,
  shani: 19,
  budha: 17,
};

const YEAR_MS = 365.25636 * 24 * 60 * 60 * 1000;

export type DashaPeriod = {
  lord: string;
  start: string;
  end: string;
};

function addYears(start: Date, years: number): Date {
  return new Date(start.getTime() + years * YEAR_MS);
}

export function vimshottari(moonSidereal: number, birth: Date, on = new Date()) {
  const nak = nakshatraIndex(moonSidereal);
  const span = 360 / 27;
  const progressed = (moonSidereal % span) / span;
  const startLord = NAKSHATRAS[nak].lord as (typeof ORDER)[number];
  const startIndex = ORDER.indexOf(startLord);
  const balanceYears = YEARS[startLord] * (1 - progressed);

  const mahadashas: DashaPeriod[] = [];
  let cursor = new Date(birth.getTime() - (YEARS[startLord] - balanceYears) * YEAR_MS);
  for (let i = 0; i < 9; i += 1) {
    const lord = ORDER[(startIndex + i) % 9];
    const end = addYears(cursor, YEARS[lord]);
    mahadashas.push({ lord, start: cursor.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) });
    cursor = end;
  }

  const current = mahadashas.find((period) => on >= new Date(period.start) && on < new Date(`${period.end}T00:00:00Z`)) ?? mahadashas[0];
  const mahaStart = new Date(current.start);
  const mahaYears = YEARS[current.lord as (typeof ORDER)[number]];
  const lordIndex = ORDER.indexOf(current.lord as (typeof ORDER)[number]);
  const antardashas: DashaPeriod[] = [];
  let antarCursor = mahaStart;
  for (let i = 0; i < 9; i += 1) {
    const lord = ORDER[(lordIndex + i) % 9];
    const years = (mahaYears * YEARS[lord]) / 120;
    const end = addYears(antarCursor, years);
    antardashas.push({ lord, start: antarCursor.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) });
    antarCursor = end;
  }
  const antardasha =
    antardashas.find((period) => on >= new Date(period.start) && on < new Date(`${period.end}T00:00:00Z`)) ?? antardashas[0];

  return {
    nakshatra: NAKSHATRAS[nak].en,
    birthLord: startLord,
    balanceYears,
    mahadashas,
    currentMahadasha: current,
    antardashas,
    currentAntardasha: antardasha,
    yearLengthDays: 365.25636,
  };
}
