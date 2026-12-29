import { adToBs } from "./sambat";

/** Bikram Sambat year that begins the current Loho rule. 2077 is मुषा. */
export const LOHO_ANCHOR_BS = 2077;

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

/**
 * Year whose Loho applies. For now this is the Bikram Sambat year itself.
 * A later rule can switch the boundary to a Lhosar date without changing callers.
 */
export function lohoYear(bsYear: number) {
  return bsYear;
}

export function lohoIndex(bsYear: number) {
  const year = lohoYear(bsYear);
  return ((((year - LOHO_ANCHOR_BS) % 12) + 12) % 12) + 1;
}

export function lohoForBsYear(bsYear: number) {
  return LOHO[lohoIndex(bsYear) - 1];
}

/** Bikram Sambat year covering most days of an AD month. A tie keeps the later year. */
export function majorityBsYear(days: string[]) {
  const counts = new Map<number, number>();
  for (const day of days) {
    const year = adToBs(day).year;
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  let bestYear = days.length ? adToBs(days[0]).year : LOHO_ANCHOR_BS;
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
