import type { Lang } from "./site";

/** Print and download signature. Change the wording here only. */
export const PREMIUM_PRINT_SIGNATURE: Record<Lang, string> = {
  en: "All calculations and information shown here have been reviewed and approved by Jyotishi Harisaran Bajgai.",
  ne: "यहाँ देखाइएका सबै गणना र जानकारी ज्योतिषी हरिशरण बजगाईद्वारा जाँच गरी स्वीकृत गरिएका हुन्।",
  hi: "यहाँ दी गई सभी गणनाएँ और जानकारी ज्योतिषी हरिशरण बजगाई द्वारा जाँची और स्वीकृत की गई हैं।",
};

export function premiumPrintSignature(lang: Lang): string {
  return PREMIUM_PRINT_SIGNATURE[lang];
}

export function showPremiumPrintSignature(viewer: { gating: boolean; unlocked: boolean }): boolean {
  return viewer.gating && viewer.unlocked;
}
