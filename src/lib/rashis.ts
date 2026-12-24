export const RASHIS = [
  { id: "mesh", roman: "Mesh", ne: "मेष", en: "Aries", symbol: "♈" },
  { id: "vrishabh", roman: "Vrishabh", ne: "वृषभ", en: "Taurus", symbol: "♉" },
  { id: "mithun", roman: "Mithun", ne: "मिथुन", en: "Gemini", symbol: "♊" },
  { id: "kark", roman: "Kark", ne: "कर्कट", en: "Cancer", symbol: "♋" },
  { id: "singh", roman: "Singh", ne: "सिंह", en: "Leo", symbol: "♌" },
  { id: "kanya", roman: "Kanya", ne: "कन्या", en: "Virgo", symbol: "♍" },
  { id: "tula", roman: "Tula", ne: "तुला", en: "Libra", symbol: "♎" },
  { id: "vrishchik", roman: "Vrishchik", ne: "वृश्चिक", en: "Scorpio", symbol: "♏" },
  { id: "dhanu", roman: "Dhanu", ne: "धनु", en: "Sagittarius", symbol: "♐" },
  { id: "makar", roman: "Makar", ne: "मकर", en: "Capricorn", symbol: "♑" },
  { id: "kumbh", roman: "Kumbh", ne: "कुम्भ", en: "Aquarius", symbol: "♒" },
  { id: "meen", roman: "Meen", ne: "मीन", en: "Pisces", symbol: "♓" },
] as const;

export type RashiId = (typeof RASHIS)[number]["id"];

export function rashiById(id: string) {
  return RASHIS.find((rashi) => rashi.id === id);
}

export function rashiLabel(id: string) {
  const rashi = rashiById(id);
  if (!rashi) return id;
  return `${rashi.roman} · ${rashi.ne} · ${rashi.en}`;
}
