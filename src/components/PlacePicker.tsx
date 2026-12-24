"use client";

import { useRouter } from "next/navigation";
import { messages } from "@/lib/i18n";
import { PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function PlacePicker({
  lang,
  placeId,
  label,
}: {
  lang: Lang;
  placeId: string;
  label: string;
}) {
  const router = useRouter();
  const countries = [...new Set(PLACES.map((place) => place.country))];
  const current = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const m = messages(lang);

  async function choose(id: string) {
    await fetch("/api/place", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-2 text-sm sm:w-auto sm:flex-none">
      <span className="sr-only">{label}</span>
      <select
        aria-label={m.cityLabel}
        className="min-w-0 max-w-full flex-1 rounded-full border border-line bg-white px-2 py-1 text-sm text-indigo sm:max-w-[11rem] sm:flex-none"
        value={current.id}
        onChange={(event) => {
          if (event.target.value) void choose(event.target.value);
        }}
      >
        {PLACES.filter((place) => place.country === current.country).map((place) => (
          <option key={place.id} value={place.id}>
            {lang === "ne" ? place.cityNe : place.city}
          </option>
        ))}
      </select>
      <select
        aria-label={m.countryLabel}
        className="min-w-0 max-w-full flex-1 rounded-full border border-line bg-white px-2 py-1 text-sm text-indigo sm:max-w-[9rem] sm:flex-none"
        value={current.country}
        onChange={(event) => {
          const next = PLACES.find((place) => place.country === event.target.value);
          if (next) void choose(next.id);
        }}
      >
        {countries.map((country) => {
          const sample = PLACES.find((place) => place.country === country);
          return (
            <option key={country} value={country}>
              {lang === "ne" ? sample?.countryNe : country}
            </option>
          );
        })}
      </select>
    </div>
  );
}
