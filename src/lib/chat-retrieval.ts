import pages from "./jyotish/jyotih-sara-pages.json";

type BookPage = { page: number; text: string };
const STOP = new Set(["the", "and", "for", "what", "how", "when", "with", "about", "does", "will", "from", "मेरो", "क्या", "और", "का", "की", "है"]);

function terms(text: string) {
  return [...new Set((text.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
    .filter((word) => word.length >= 2 && !STOP.has(word)))];
}

const indexed = (pages as BookPage[]).map((page) => ({
  ...page,
  words: new Set(terms(page.text)),
}));

export function searchBook(query: string, limit = 5, prefer: string[] = []): BookPage[] {
  const words = terms(query).slice(0, 40);
  const frequencies = new Map(words.map((word) => [word, indexed.reduce((n, page) => n + Number(page.words.has(word)), 0)]));
  return indexed.map((page) => ({
    page: page.page,
    text: page.text,
    score: words.reduce((sum, word) => {
      const count = frequencies.get(word) ?? 0;
      return sum + (page.words.has(word) && count ? Math.log(1 + indexed.length / count) : 0);
    }, 0) + prefer.reduce((sum, phrase) => sum + (phrase && page.text.includes(phrase) ? 4 : 0), 0),
  })).filter((page) => page.score > 0 && page.text.length >= 100)
    .sort((a, b) => b.score - a.score || a.page - b.page)
    .slice(0, limit)
    .map(({ page, text }) => ({ page, text: text.slice(0, 4000) }));
}

export function searchBookPhrases(phrases: string[], limit = 6): BookPage[] {
  const wanted = phrases.map((phrase) => phrase.trim()).filter(Boolean);
  return (pages as BookPage[])
    .map((page) => ({
      page: page.page,
      text: page.text,
      score: wanted.reduce((sum, phrase) => sum + (page.text.includes(phrase) ? 1 : 0), 0)
        + (page.text.includes("दशाफल") ? 3 : 0),
    }))
    .filter((page) => page.score > 0 && page.text.length >= 100)
    .sort((a, b) => b.score - a.score || a.page - b.page)
    .slice(0, limit)
    .map(({ page, text }) => ({ page, text: text.slice(0, 4000) }));
}
