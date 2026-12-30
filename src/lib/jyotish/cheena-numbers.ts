const CHEENA_NUMBER = /[0-9०-९]+(?:[°′″:.\-][0-9०-९]+)*[°′″]?/g;

export function splitCheenaNumbers(text: string): { text: string; number: boolean }[] {
  const parts: { text: string; number: boolean }[] = [];
  let last = 0;
  for (const match of text.matchAll(CHEENA_NUMBER)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), number: false });
    parts.push({ text: match[0], number: true });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), number: false });
  if (parts.length === 0) parts.push({ text, number: false });
  return parts;
}
