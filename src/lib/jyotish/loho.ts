import { adToBs } from "./sambat";

/** Bikram Sambat year that begins the current Loho rule. 2077 is मुषा. */
export const LOHO_ANCHOR_BS = 2077;

/**
 * The one switch for when the Loho year changes.
 * "lhosar" changes the animal on Poush 15, the Gurung Tamu Lhosar date.
 * "baisakh-1" keeps the older rule, where the Loho year is the Bikram Sambat year.
 */
export const LOHO_BOUNDARY: "baisakh-1" | "lhosar" = "lhosar";

/** Poush is the ninth Bikram Sambat month. The lho changes on day 15. */
export const LOHO_LHO_MONTH = 9;
export const LOHO_LHO_DAY = 15;

export const LOHO = [
  { ne: "मुषा", en: "Mouse" },
  { ne: "गाई", en: "Cow" },
  { ne: "बाघ", en: "Tiger" },
  { ne: "बिरालो", en: "Cat" },
  { ne: "गरूड", en: "Garuda" },
  { ne: "सर्प", en: "Snake" },
  { ne: "घोडा", en: "Horse" },
  { ne: "भेडा", en: "Sheep" },
  { ne: "वानर", en: "Monkey" },
  { ne: "चरा", en: "Bird" },
  { ne: "कुकुर", en: "Dog" },
  { ne: "सुगुर", en: "Pig" },
] as const;

function lhoYearFromBsDate(bsYear: number, month: number, day: number) {
  if (month > LOHO_LHO_MONTH || (month === LOHO_LHO_MONTH && day >= LOHO_LHO_DAY)) return bsYear + 1;
  return bsYear;
}

/**
 * Year whose Loho applies.
 * Callers that already resolved a Lhosar year pass that year through.
 * Date-based callers should use lohoYearForDay.
 */
export function lohoYear(bsYear: number) {
  return bsYear;
}

/** Loho year for one civil day, using the configured boundary. */
export function lohoYearForDay(adDay: string) {
  const bs = adToBs(adDay);
  if (LOHO_BOUNDARY === "baisakh-1") return bs.year;
  return lhoYearFromBsDate(bs.year, bs.month, bs.day);
}

export function lohoIndex(bsYear: number) {
  const year = lohoYear(bsYear);
  return ((((year - LOHO_ANCHOR_BS) % 12) + 12) % 12) + 1;
}

export function lohoForBsYear(bsYear: number) {
  return LOHO[lohoIndex(bsYear) - 1];
}

export function lohoForDay(adDay: string) {
  return lohoForBsYear(lohoYearForDay(adDay));
}

/** Loho year covering most days of an AD month. A tie keeps the later year. */
export function majorityBsYear(days: string[]) {
  const counts = new Map<number, number>();
  for (const day of days) {
    const year = lohoYearForDay(day);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  let bestYear = days.length ? lohoYearForDay(days[0]) : LOHO_ANCHOR_BS;
  let bestCount = 0;
  for (const [year, count] of counts) {
    if (count > bestCount || (count === bestCount && year > bestYear)) {
      bestYear = year;
      bestCount = count;
    }
  }
  return bestYear;
}

export function lohoBannerLabel(bsYear: number, lang: "en" | "ne" | "hi") {
  const animal = lohoForBsYear(bsYear);
  if (lang === "hi") return `लोहो: ${animal.ne}`;
  return lang === "ne" ? `लोहो: ${animal.ne}` : `Loho: ${animal.en} (${animal.ne})`;
}
