"use client";

import React, { useEffect, useMemo, useState } from "react";
import { messages } from "@/lib/i18n";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

type CityHit = { id: string; name: string; timeZone: string };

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
  const startCity = placeId.startsWith("city:");
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [stateId, setStateId] = useState(startCity ? "" : start.id);
  const [cityQuery, setCityQuery] = useState("");
  const [cityId, setCityId] = useState(startCity ? placeId : "");
  const [hits, setHits] = useState<CityHit[]>([]);
  const [example, setExample] = useState("");
  const [open, setOpen] = useState(false);
  const countries = useMemo(() => countriesInOrder(), []);
  const places = PLACES.filter((place) => place.country === country);
  const effectiveId = cityId || stateId || start.id;

  useEffect(() => {
    if (!startCity) return;
    let cancelled = false;
    void fetch(`/api/cities?id=${encodeURIComponent(placeId)}&lang=${lang}`)
      .then((response) => response.json())
      .then((payload: { city?: CityHit & { placeId?: string } }) => {
        if (cancelled || !payload.city) return;
        const parent = PLACES.find((place) => place.id === payload.city?.placeId);
        if (parent) {
          setCountry(parent.country);
          setStateId(parent.id);
        }
        setCityId(payload.city.id);
        setCityQuery(payload.city.name);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [lang, placeId, startCity]);

  useEffect(() => {
    if (!stateId) return;
    const handle = window.setTimeout(() => {
      void fetch(`/api/cities?placeId=${encodeURIComponent(stateId)}&q=${encodeURIComponent(cityQuery)}&lang=${lang}`)
        .then((response) => response.json())
        .then((payload: { cities?: CityHit[]; example?: string }) => {
          setHits(payload.cities ?? []);
          if (payload.example) setExample(payload.example);
        })
        .catch(() => setHits([]));
    }, 180);
    return () => window.clearTimeout(handle);
  }, [cityQuery, lang, stateId]);

  function chooseState(nextId: string) {
    setStateId(nextId);
    setCityId("");
    setCityQuery("");
    setHits([]);
    setExample("");
    onPlaceChange?.(nextId);
  }

  function chooseCity(hit: CityHit) {
    setCityId(hit.id);
    setCityQuery(hit.name);
    setOpen(false);
    onPlaceChange?.(hit.id);
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <input type="hidden" name={`${prefix}_place`} value={effectiveId} />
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
            if (next) chooseState(next.id);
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
        <label htmlFor={`${prefix}_state`}>{m.stateLabel}</label>
        <select
          id={`${prefix}_state`}
          value={stateId}
          onChange={(event) => chooseState(event.target.value)}
          required
        >
          {places.map((place) => (
            <option key={place.id} value={place.id}>
              {lang === "en" ? place.city : place.cityNe}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${prefix}_city`}>{m.birthCityLabel}</label>
        <input
          id={`${prefix}_city`}
          type="search"
          autoComplete="off"
          value={cityQuery}
          placeholder={example || m.cityPlaceholder}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setCityQuery(event.target.value);
            setCityId("");
            setOpen(true);
            if (stateId) onPlaceChange?.(stateId);
          }}
        />
        {open && hits.length ? (
          <ul className="mt-1 max-h-48 overflow-auto rounded border border-stone-300 bg-white" role="listbox">
            {hits.map((hit) => (
              <li key={hit.id}>
                <button type="button" className="block w-full px-3 py-2 text-left" onClick={() => chooseCity(hit)}>
                  {hit.name}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
