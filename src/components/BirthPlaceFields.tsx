"use client";

import React, { useMemo, useState } from "react";
import { messages } from "@/lib/i18n";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function BirthPlaceFields({
  lang,
  placeId,
  prefix,
  onPlaceChange,
}: {
  lang: Lang;
  placeId: string;
  prefix: string;
  onPlaceChange?: (placeId: string) => void;
}) {
  const m = messages(lang);
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [selectedId, setSelectedId] = useState(start.id);
  const countries = useMemo(() => countriesInOrder(), []);
  const places = PLACES.filter((place) => place.country === country);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="field">
        <label htmlFor={`${prefix}_country`}>{m.countryLabel}</label>
        <select
          id={`${prefix}_country`}
          value={country}
          onChange={(event) => {
            const nextCountry = event.target.value;
            const next =
              nextCountry === "United States"
                ? PLACES.find((place) => place.id === "etna-oh")
                : PLACES.find((place) => place.country === nextCountry);
            setCountry(nextCountry);
            if (next) {
              setSelectedId(next.id);
              onPlaceChange?.(next.id);
            }
          }}
        >
          {countries.map((item) => {
            const sample = PLACES.find((place) => place.country === item);
            return (
              <option key={item} value={item}>
                {lang === "en" ? item : sample?.countryNe}
              </option>
            );
          })}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${prefix}_place`}>{m.birthPlace}</label>
        <select
          id={`${prefix}_place`}
          name={`${prefix}_place`}
          value={selectedId}
          onChange={(event) => {
            setSelectedId(event.target.value);
            onPlaceChange?.(event.target.value);
          }}
          required
        >
          {places.map((place) => (
            <option key={place.id} value={place.id}>
              {lang === "en" ? place.city : place.cityNe}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
