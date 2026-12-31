import { NAKSHATRAS, YOGA_NE } from "./constants";
import { RASHIS } from "../rashis";
import { neDigits } from "./sambat";

/** Owner-approved Cheena numbering. Index 0 is number 1. */
export const CHEENA_NAKSHATRA = NAKSHATRAS.map((item) => item.ne);
export const CHEENA_YOGA = [...YOGA_NE];
export const CHEENA_KARANA = ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि", "शकुनि", "चतुष्पद", "नाग", "किंस्तुघ्न"] as const;
export const CHEENA_VARNA = ["ब्राह्मण", "क्षत्रिय", "वैश्य", "शूद्र"] as const;
export const CHEENA_YONI = ["अश्व", "गज", "मेष", "सर्प", "श्वान", "मार्जार", "मूषक", "गौ", "महिष", "व्याघ्र", "मृग", "वानर", "नकुल", "सिंह"] as const;
export const CHEENA_GANA = ["देव", "मनुष्य", "राक्षस"] as const;
export const CHEENA_NADI = ["आद्य", "मध्य", "अन्त्य"] as const;
export const CHEENA_RASHI = RASHIS.map((item) => item.ne);

/** Repeat the class word after the name. Owner confirmed all five. */
export const CHEENA_REPEAT_WORD = {
  varna: true,
  yoni: true,
  vaira: true,
  gana: true,
  nadi: true,
} as const;

const KARANA_ALIAS: Record<string, string> = {
  चतुष्पाद: "चतुष्पद",
};

const YONI_ALIAS: Record<string, string> = {
  गो: "गौ",
  अज: "मेष",
  बिलाव: "मार्जार",
  बिडाल: "मार्जार",
};

export function cheenaNumber(list: readonly string[], name: string, aliases: Record<string, string> = {}) {
  const canonical = aliases[name] ?? name;
  const index = list.indexOf(canonical);
  if (index < 0) throw new Error(`Unknown Cheena name: ${name}`);
  return { number: neDigits(index + 1), latin: String(index + 1), name: canonical };
}

export function cheenaKarana(name: string) {
  return cheenaNumber(CHEENA_KARANA, name, KARANA_ALIAS);
}

export function cheenaYoni(name: string) {
  return cheenaNumber(CHEENA_YONI, name, YONI_ALIAS);
}

export function cheenaRashi(name: string) {
  return cheenaNumber(CHEENA_RASHI, name);
}

/** Drekkana 1 stays on the lagna sign, 2 is the 5th sign, 3 is the 9th sign. Signs are 0–11. */
export function drekkanaSignIndex(lagnaRashi: number, drekkana: number) {
  const step = drekkana === 2 ? 4 : drekkana === 3 ? 8 : 0;
  return (lagnaRashi + step) % 12;
}

function ghatiPala(end: { ghati: string | number; pala: string | number }) {
  return `घटी ${neDigits(end.ghati)} पला ${neDigits(String(end.pala).padStart(2, "0"))}`;
}

function angaTail(choice: string, birthNumber: string, birthName: string, locative: string) {
  if (choice === "para") return `परतो ${birthNumber} ${birthName} ${locative} जन्म`;
  return `तस्य ${locative}`;
}

function repeated(label: string, number: string, name: string, repeat: boolean) {
  return repeat ? `${label} ${number} ${name} ${label}` : `${label} ${number} ${name}`;
}

export function cheenaTithiLine(input: {
  lunarMonth: string;
  paksha: string;
  tithiNumber: string;
  tithiName: string;
  end: { ghati: string | number; pala: string | number };
  choice: string;
  birthNumber: string;
  birthName: string;
}) {
  return `चान्द्रमास ${input.lunarMonth} ${input.paksha} पक्षे तिथौ ${input.tithiNumber} ${input.tithiName} तिथि ${ghatiPala(input.end)} ${angaTail(input.choice, input.birthNumber, input.birthName, "तिथौ")}`;
}

export function cheenaNakshatraLine(input: {
  name: string;
  end: { ghati: string | number; pala: string | number };
  choice: string;
  birthName: string;
}) {
  const item = cheenaNumber(CHEENA_NAKSHATRA, input.name);
  const birth = cheenaNumber(CHEENA_NAKSHATRA, input.birthName);
  return `नक्षत्रे ${item.number} ${item.name} नक्षत्र ${ghatiPala(input.end)} ${angaTail(input.choice, birth.number, birth.name, "नक्षत्रे")}`;
}

export function cheenaBhuktaLine(input: {
  name: string;
  bhukta: { ghati: number; pala: number };
  bhogya: { ghati: number; pala: number };
  bhabhoga: { ghati: number; pala: number };
}) {
  const part = (value: { ghati: number; pala: number }) => `घटी ${neDigits(value.ghati)} पला ${neDigits(String(value.pala).padStart(2, "0"))}`;
  return `${input.name} नक्षत्र भुक्त ${part(input.bhukta)} भोग्या ${part(input.bhogya)} भभोग ${part(input.bhabhoga)}`;
}

export function cheenaYogaLine(input: {
  name: string;
  end: { ghati: string | number; pala: string | number };
  choice: string;
  birthName: string;
}) {
  const item = cheenaNumber(CHEENA_YOGA, input.name);
  const birth = cheenaNumber(CHEENA_YOGA, input.birthName);
  return `योगे ${item.number} ${item.name} योग ${ghatiPala(input.end)} ${angaTail(input.choice, birth.number, birth.name, "योगे")}`;
}

export function cheenaKaranaLine(input: {
  name: string;
  end: { ghati: string | number; pala: string | number };
  choice: string;
  birthName: string;
}) {
  const item = cheenaKarana(input.name);
  const birth = cheenaKarana(input.birthName);
  return `करणे ${item.number} ${item.name} करण ${ghatiPala(input.end)} ${angaTail(input.choice, birth.number, birth.name, "करणे")}`;
}

function englishTail(choice: string, birthNumber: string, birthName: string) {
  return choice === "para" ? `parato ${birthNumber} ${birthName} at birth` : "tasya";
}

export function cheenaEnglishAngaLine(input: {
  label: string;
  number: string;
  name: string;
  end: { ghati: number; pala: number };
  choice: string;
  birthNumber: string;
  birthName: string;
}) {
  const pala = String(input.end.pala).padStart(2, "0");
  return `${input.label} ${input.number} ${input.name} · ${input.end.ghati} ghati ${pala} pala · ${englishTail(input.choice, input.birthNumber, input.birthName)}`;
}

export function cheenaLagnaLine(input: {
  lagna: string;
  navamsha: string;
  navamshaPada: string;
  drekkana: string;
  hora: string;
}) {
  const lagna = cheenaRashi(input.lagna);
  const amsha = cheenaRashi(input.navamsha);
  const drekkanaNumber = Number(String(input.drekkana).replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit))));
  const sign = CHEENA_RASHI[drekkanaSignIndex(RASHIS.findIndex((item) => item.ne === input.lagna), drekkanaNumber)];
  return `लग्ने ${lagna.number} ${lagna.name} लग्ने अंशके ${amsha.number} ${amsha.name} अंशके नवांशके ${input.navamshaPada} द्रेष्काणे ${neDigits(drekkanaNumber)} ${sign} द्रेष्काणे होरा ${input.hora}`;
}

export function cheenaRashiLine(input: {
  moonRashi: string;
  varna: string;
  yoni: string;
  vaira: string;
  gana: string;
  nadi: string;
}) {
  const rashi = cheenaRashi(input.moonRashi);
  const varna = cheenaNumber(CHEENA_VARNA, input.varna);
  const yoni = cheenaYoni(input.yoni);
  const vaira = cheenaYoni(input.vaira);
  const gana = cheenaNumber(CHEENA_GANA, input.gana);
  const nadi = cheenaNumber(CHEENA_NADI, input.nadi);
  return [
    `राशौ ${rashi.number} ${rashi.name} राशौ`,
    repeated("वर्ण", varna.number, varna.name, CHEENA_REPEAT_WORD.varna),
    repeated("योनि", yoni.number, yoni.name, CHEENA_REPEAT_WORD.yoni),
    repeated("वैर", vaira.number, vaira.name, CHEENA_REPEAT_WORD.vaira),
    repeated("गण", gana.number, gana.name, CHEENA_REPEAT_WORD.gana),
    repeated("नाडी", nadi.number, nadi.name, CHEENA_REPEAT_WORD.nadi),
  ].join(" ");
}
