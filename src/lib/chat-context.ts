import type { Lang } from "./site";

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatChartFacts = {
  lagna?: { ne?: string; en?: string; roman?: string };
  moonNakshatra?: { ne?: string; en?: string };
  china?: { moonRashi?: string; birthNakshatra?: string } | null;
  positions?: { name: string; sign?: string; signNe?: string; house?: number }[];
  dasha?: {
    mahadasha?: { lord?: string };
    antardasha?: { lord?: string };
  };
};

const LORDS: Record<string, { en: string; ne: string; terms: string[] }> = {
  surya: { en: "Sun", ne: "सूर्य", terms: ["सूर्य", "रवि", "सूर्यदशा"] },
  chandra: { en: "Moon", ne: "चन्द्र", terms: ["चन्द्र", "चन्द्रमा", "शशि"] },
  mangal: { en: "Mars", ne: "मंगल", terms: ["मंगल", "कुज", "भौम"] },
  budha: { en: "Mercury", ne: "बुध", terms: ["बुध", "बुघ", "बुधदशा"] },
  guru: { en: "Jupiter", ne: "गुरु", terms: ["गुरु", "बृहस्पति", "जीव", "गुरुदशा"] },
  shukra: { en: "Venus", ne: "शुक्र", terms: ["शुक्र", "भार्गव"] },
  shani: { en: "Saturn", ne: "शनि", terms: ["शनि", "शनैश्चर"] },
  rahu: { en: "Rahu", ne: "राहु", terms: ["राहु"] },
  ketu: { en: "Ketu", ne: "केतु", terms: ["केतु"] },
};

const PLANET_BY_EN: Record<string, string> = {
  Sun: "surya",
  Moon: "chandra",
  Mars: "mangal",
  Mercury: "budha",
  Jupiter: "guru",
  Venus: "shukra",
  Saturn: "shani",
  Rahu: "rahu",
  Ketu: "ketu",
};

export function replyLanguage(question: string, pageLang: Lang): Lang {
  if (/[\u0900-\u097F]/.test(question)) return pageLang === "hi" ? "hi" : "ne";
  return "en";
}

function lordInfo(lord: string | undefined) {
  return lord ? LORDS[lord] : undefined;
}

function placement(chart: ChatChartFacts, lord: string | undefined) {
  const info = lordInfo(lord);
  if (!info) return "";
  const position = chart.positions?.find((item) => PLANET_BY_EN[item.name] === lord);
  if (!position) return info.ne;
  return `${info.ne} ${position.signNe ?? position.sign ?? ""} भाव ${position.house ?? ""}`.trim();
}

export function isFollowUp(question: string) {
  const text = question.trim().toLowerCase().replace(/[?!.।]+$/g, "");
  if (/^(what (it|that|this) does|what does (it|that|this) (do|does|mean)|what about (it|that|this)|and then|tyo ke ho|yo ke ho)$/i.test(text)) return true;
  if (/^(त्यो के हो|यो के हो|अनि के|त्यसको फल के हो)$/.test(text)) return true;
  return text.split(/\s+/).length <= 4 && !/(lagna|dasha|dasa|nakshatra|rashi|लग्न|दशा|नक्षत्र|राशि)/i.test(text);
}

export function resolveQuestion(question: string, history: ChatTurn[], chart: ChatChartFacts) {
  if (!isFollowUp(question) || history.length === 0) return question;
  const previousUser = [...history].reverse().find((turn) => turn.role === "user")?.content ?? "";
  const previousAnswer = [...history].reverse().find((turn) => turn.role === "assistant")?.content ?? "";
  const maha = lordInfo(chart.dasha?.mahadasha?.lord);
  const antar = lordInfo(chart.dasha?.antardasha?.lord);
  const aboutDasha = /dasha|dasa|दशा|महादशा|अन्तर्दशा/i.test(`${previousUser} ${previousAnswer} ${question}`);
  if (aboutDasha && maha && antar) {
    return `${question} This follows the earlier question about the current dasha. Explain the effects of the current ${maha.en} mahadasha and ${antar.en} antardasha for this kundali.`;
  }
  return `${question} This follows the earlier question: ${previousUser}. Earlier answer: ${previousAnswer}`;
}

export function chartSearchTerms(chart: ChatChartFacts) {
  const maha = chart.dasha?.mahadasha?.lord;
  const antar = chart.dasha?.antardasha?.lord;
  const terms = [
    chart.lagna?.ne,
    chart.lagna?.en,
    "लग्न",
    chart.moonNakshatra?.ne,
    chart.china?.moonRashi,
    chart.china?.birthNakshatra,
    "महादशा",
    "अन्तर्दशा",
    "दशाफल",
    "भावफल",
    ...(lordInfo(maha)?.terms ?? []),
    ...(lordInfo(antar)?.terms ?? []),
    placement(chart, maha),
    placement(chart, antar),
  ];
  return terms.filter((term): term is string => Boolean(term && term.trim())).join(" ");
}

export function broadDashaQuery(chart: ChatChartFacts) {
  const maha = lordInfo(chart.dasha?.mahadasha?.lord);
  const antar = lordInfo(chart.dasha?.antardasha?.lord);
  return ["दशाफल", "महादशा", "अन्तर्दशा", "भावफल", ...(maha?.terms ?? []), ...(antar?.terms ?? [])].join(" ");
}

export function mentionsDashaLord(text: string, chart: ChatChartFacts) {
  const lords = [chart.dasha?.mahadasha?.lord, chart.dasha?.antardasha?.lord];
  return lords.some((lord) => lordInfo(lord)?.terms.some((term) => text.includes(term)));
}
