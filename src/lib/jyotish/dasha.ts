import { NAKSHATRAS, nakshatraIndex, nakshatraProgress } from "./constants";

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

function iso(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Standard Vimshottari sub-periods: each lasts parentYears * lordYears / 120. */
export function subPeriods(start: string, lord: string, parentYears: number): DashaPeriod[] {
  const lordIndex = ORDER.indexOf(lord as (typeof ORDER)[number]);
  const periods: DashaPeriod[] = [];
  let cursor = new Date(`${start}T00:00:00Z`);
  for (let i = 0; i < 9; i += 1) {
    const subLord = ORDER[(lordIndex + i) % 9];
    const end = addYears(cursor, (parentYears * YEARS[subLord]) / 120);
    periods.push({ lord: subLord, start: iso(cursor), end: iso(end) });
    cursor = end;
  }
  return periods;
}

function closeToParent(periods: DashaPeriod[], end: string) {
  const last = periods.at(-1);
  if (last) last.end = end;
  return periods;
}

export function periodYears(lord: string) {
  return YEARS[lord as (typeof ORDER)[number]] ?? 0;
}

export function currentPeriod(periods: DashaPeriod[], on = new Date()) {
  return periods.find((period) => on >= new Date(period.start) && on < new Date(`${period.end}T00:00:00Z`)) ?? periods[0];
}

export function vimshottari(moonSidereal: number, birth: Date, on = new Date()) {
  const nak = nakshatraIndex(moonSidereal);
  const progressed = nakshatraProgress(moonSidereal);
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

  const current = currentPeriod(mahadashas, on);
  const timeline = mahadashas.map((maha) => ({
    ...maha,
    antardashas: closeToParent(subPeriods(maha.start, maha.lord, YEARS[maha.lord as (typeof ORDER)[number]]), maha.end),
  }));
  const antardashas = timeline.find((maha) => maha.lord === current.lord && maha.start === current.start)?.antardashas
    ?? closeToParent(subPeriods(current.start, current.lord, YEARS[current.lord as (typeof ORDER)[number]]), current.end);
  const antardasha = currentPeriod(antardashas, on);
  const antarYears = (YEARS[current.lord as (typeof ORDER)[number]] * YEARS[antardasha.lord as (typeof ORDER)[number]]) / 120;
  const pratyantars = closeToParent(subPeriods(antardasha.start, antardasha.lord, antarYears), antardasha.end);
  const pratyantar = currentPeriod(pratyantars, on);

  return {
    nakshatra: NAKSHATRAS[nak].en,
    birthLord: startLord,
    balanceYears,
    mahadashas,
    timeline,
    currentMahadasha: current,
    antardashas,
    currentAntardasha: antardasha,
    currentPratyantar: pratyantar,
    yearLengthDays: 365.25636,
  };
}
