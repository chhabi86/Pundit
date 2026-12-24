"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/site";

export function LanguageSwitcher({ lang, english, nepali, label }: { lang: Lang; english: string; nepali: string; label: string }) {
  const router = useRouter();

  async function choose(next: Lang) {
    if (next === lang) return;
    await fetch("/api/language", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang: next }),
    });
    router.refresh();
  }

  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white p-0.5" role="group" aria-label={label}>
      <button
        type="button"
        className={`rounded-full px-2.5 py-1 text-sm ${lang === "en" ? "bg-indigo text-white" : "text-indigo"}`}
        aria-pressed={lang === "en"}
        onClick={() => choose("en")}
      >
        {english}
      </button>
      <button
        type="button"
        className={`rounded-full px-2.5 py-1 text-sm ${lang === "ne" ? "bg-indigo text-white" : "text-indigo"}`}
        aria-pressed={lang === "ne"}
        onClick={() => choose("ne")}
      >
        {nepali}
      </button>
    </div>
  );
}
