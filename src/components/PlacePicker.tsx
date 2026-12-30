"use client";

import { useRouter } from "next/navigation";
import { messages } from "@/lib/i18n";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function PlacePicker({
  lang,
  placeId,
  label,
  timeZoneLabel,
}: {
  lang: Lang;
  placeId: string;
  label: string;
  timeZoneLabel: string;
}) {
  const router = useRouter();
  const countries = countriesInOrder();
  const current = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const m = messages(lang);
  const divisions = PLACES.filter((place) => place.country === current.country);

  async function choose(id: string) {
    await fetch("/api/place", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  return (
    <div className="place-picker flex w-full min-w-0 flex-wrap items-center gap-2 text-sm sm:w-auto sm:flex-none">
      <span className="sr-only">{label}</span>
      <select
        aria-label={m.countryLabel}
        className="place-select min-w-0 max-w-full flex-1 rounded-full border border-line bg-white px-2 py-1 text-sm text-indigo sm:max-w-[12.5rem] sm:flex-none"
        value={current.country}
        onChange={(event) => {
          const nextCountry = event.target.value;
          const next =
            nextCountry === "United States"
              ? PLACES.find((place) => place.id === "etna-oh")
              : PLACES.find((place) => place.country === nextCountry);
          if (next) void choose(next.id);
        }}
      >
        {countries.map((country) => {
          const sample = PLACES.find((place) => place.country === country);
          return (
            <option key={country} value={country}>
              {lang === "en" ? country : sample?.countryNe}
            </option>
          );
        })}
      </select>
      <select
        aria-label={m.cityLabel}
        className="place-select min-w-0 max-w-full flex-1 rounded-full border border-line bg-white px-2 py-1 text-sm text-indigo sm:max-w-[16rem] sm:flex-none"
        value={current.id}
        onChange={(event) => {
          if (event.target.value) void choose(event.target.value);
        }}
      >
        {divisions.map((place) => (
          <option key={place.id} value={place.id}>
            {lang === "en" ? place.city : place.cityNe}
          </option>
        ))}
      </select>
      <p className="place-zone">
        <span className="sr-only">{timeZoneLabel}: </span>
        {current.timeZone}
      </p>
    </div>
  );
}
