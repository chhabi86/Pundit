import { isLang, type Lang } from "./site";
import { t } from "./i18n";

export function langFrom(value: unknown): Lang {
  return typeof value === "string" && isLang(value) ? value : "en";
}

export function apiError(lang: Lang, key: "errorGeneric" | "errorRequired" | "errorContact" | "errorEmail" | "errorRate") {
  return t(lang, key);
}
