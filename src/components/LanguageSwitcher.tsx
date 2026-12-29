"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/site";

export function LanguageSwitcher({
  lang,
  english,
  nepali,
  hindi,
  label,
}: {
  lang: Lang;
  english: string;
  nepali: string;
  hindi: string;
  label: string;
}) {
  const router = useRouter();

  async function choose(next: Lang) {
    if (next === lang) return;
    await fetch("/api/language", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang: next }),
    });
    const url = new URL(window.location.href);
    if (next === "en") url.searchParams.delete("lang");
    else url.searchParams.set("lang", next);
    router.push(`${url.pathname}${url.search}`);
    router.refresh();
  }

  return (
    <div className="lang-switch inline-flex items-center rounded-full border border-line bg-white p-0.5" role="group" aria-label={label}>
      <button type="button" className={`rounded-full px-2.5 py-1 text-sm ${lang === "ne" ? "is-on" : "text-indigo"}`} aria-pressed={lang === "ne"} onClick={() => choose("ne")}>
        {nepali}
      </button>
      <button type="button" className={`rounded-full px-2.5 py-1 text-sm ${lang === "hi" ? "is-on" : "text-indigo"}`} aria-pressed={lang === "hi"} onClick={() => choose("hi")}>
        {hindi}
      </button>
      <button type="button" className={`rounded-full px-2.5 py-1 text-sm ${lang === "en" ? "is-on" : "text-indigo"}`} aria-pressed={lang === "en"} onClick={() => choose("en")}>
        {english}
      </button>
    </div>
  );
}
