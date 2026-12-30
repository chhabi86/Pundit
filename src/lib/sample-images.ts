export type SampleImageKey =
  | "book"
  | "samagri"
  | "puja"
  | "havan"
  | "kalash"
  | "diya"
  | "rudraksha"
  | "temple"
  | "generic";

const RULES: { key: SampleImageKey; words: string[] }[] = [
  { key: "book", words: ["pdf", "book", "ebook", "kundli", "cheena", "document", "पत्र"] },
  { key: "samagri", words: ["samagri", "सामग्री", " सामग्री"] },
  { key: "havan", words: ["havan", "hawan", "hom", "होम", "हवन"] },
  { key: "kalash", words: ["kalash", "कलश"] },
  { key: "diya", words: ["diya", "deep", "lamp", "दीया", "दीप"] },
  { key: "rudraksha", words: ["rudraksha", "mala", "रुद्राक्ष", "माला"] },
  { key: "temple", words: ["temple", "mandir", "मन्दिर", "मंदिर"] },
  { key: "puja", words: ["puja", "pooja", "service", "ritual", "पूजा", "कर्म"] },
];

export function sampleImageFor(kind: string, text: string): string {
  const haystack = `${kind} ${text}`.toLowerCase();
  if (kind === "digital") return "/samples/book.svg";
  if (kind === "temple") return "/samples/temple.svg";
  for (const rule of RULES) {
    if (rule.words.some((word) => haystack.includes(word.toLowerCase()))) return `/samples/${rule.key}.svg`;
  }
  if (kind === "service") return "/samples/puja.svg";
  if (kind === "product") return "/samples/samagri.svg";
  return "/samples/generic.svg";
}

export function pageDigits(value: string | number, lang: "en" | "ne" | "hi") {
  const text = String(value);
  if (lang === "en") return text;
  return text.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit);
}
