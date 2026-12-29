import { cookies, headers } from "next/headers";
import { isLang, LANG_COOKIE, type Lang } from "./site";

export async function getLang(): Promise<Lang> {
  const headerLang = (await headers()).get("x-mandav-lang");
  if (isLang(headerLang)) return headerLang;
  const store = await cookies();
  const value = store.get(LANG_COOKIE)?.value;
  return isLang(value) ? value : "en";
}
