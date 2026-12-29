import type { Lang } from "@/lib/site";

export function copy(lang: Lang, en: string, ne: string, hi: string) {
  if (lang === "hi") return hi;
  if (lang === "ne") return ne;
  return en;
}
