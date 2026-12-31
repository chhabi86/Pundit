const CHEENA_NUMBER = /[0-9०-९]+(?:[°′″:.\-][0-9०-९]+)*[°′″]?/g;

const CHEENA_WORD = /[\p{L}\p{M}\p{N}]/u;

/** Split computed Cheena names and phrases out of a line, leaving labels unmarked. */
export function splitCheenaValues(text: string, values: readonly string[]): { text: string; value: boolean }[] {
  const phrases = [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
  const parts: { text: string; value: boolean }[] = [];
  let index = 0;
  const boundary = (start: number, length: number) => {
    const before = start === 0 ? "" : text[start - 1] ?? "";
    const after = start + length >= text.length ? "" : text[start + length] ?? "";
    return (!before || !CHEENA_WORD.test(before)) && (!after || !CHEENA_WORD.test(after));
  };
  while (index < text.length) {
    const hit = phrases.find((phrase) => text.startsWith(phrase, index) && boundary(index, phrase.length));
    if (hit) {
      parts.push({ text: hit, value: true });
      index += hit.length;
      continue;
    }
    let next = index + 1;
    while (next < text.length && !phrases.some((phrase) => text.startsWith(phrase, next) && boundary(next, phrase.length))) next += 1;
    parts.push({ text: text.slice(index, next), value: false });
    index = next;
  }
  if (parts.length === 0) parts.push({ text, value: false });
  return parts;
}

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
