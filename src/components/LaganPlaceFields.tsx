"use client";

import React, { useEffect, useMemo, useState } from "react";
import { messages } from "@/lib/i18n";
import { countriesInOrder, isKnownPlace, placeById, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

type CityHit = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  placeId?: string;
};

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="lagan-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}

export function LaganPlaceFields({
  lang,
  prefix,
  placeId,
}: {
  lang: Lang;
  prefix: string;
  placeId: string;
}) {
  const m = messages(lang);
  const startCity = placeId.startsWith("city:");
  const startState = !startCity && isKnownPlace(placeId) ? placeById(placeId) : null;
  const [country, setCountry] = useState(startState?.country ?? "");
  const [stateId, setStateId] = useState(startState?.id ?? "");
  const [cityQuery, setCityQuery] = useState("");
  const [cityId, setCityId] = useState(startCity ? placeId : "");
  const [lat, setLat] = useState(startState ? String(startState.latitude) : "");
  const [lon, setLon] = useState(startState ? String(startState.longitude) : "");
  const [tz, setTz] = useState(startState?.timeZone ?? "");
  const [hits, setHits] = useState<CityHit[]>([]);
  const [example, setExample] = useState("");
  const [open, setOpen] = useState(false);
  const countries = useMemo(() => countriesInOrder(), []);
  const places = PLACES.filter((place) => place.country === country);
  const effectiveId = cityId || stateId;

  useEffect(() => {
    if (!startCity) return;
    let cancelled = false;
    void fetch(`/api/cities?id=${encodeURIComponent(placeId)}&lang=${lang}`)
      .then((response) => response.json())
      .then((payload: { city?: CityHit }) => {
        if (cancelled || !payload.city) return;
        const parent = payload.city.placeId ? placeById(payload.city.placeId) : null;
        if (parent && parent.id === payload.city.placeId) {
          setCountry(parent.country);
          setStateId(parent.id);
        }
        setCityId(payload.city.id);
        setCityQuery(payload.city.name);
        setLat(String(payload.city.latitude));
        setLon(String(payload.city.longitude));
        setTz(payload.city.timeZone);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [lang, placeId, startCity]);

  useEffect(() => {
    if (!stateId) {
      setHits([]);
      return;
    }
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

  function applyState(nextId: string) {
    const place = placeById(nextId);
    setStateId(place.id);
    setCountry(place.country);
    setCityId("");
    setCityQuery("");
    setHits([]);
    setExample("");
    setLat(String(place.latitude));
    setLon(String(place.longitude));
    setTz(place.timeZone);
  }

  function chooseCity(hit: CityHit) {
    setCityId(hit.id);
    setCityQuery(hit.name);
    setLat(String(hit.latitude));
    setLon(String(hit.longitude));
    setTz(hit.timeZone);
    setOpen(false);
  }

  function clearPlace() {
    setCountry("");
    setStateId("");
    setCityId("");
    setCityQuery("");
    setHits([]);
    setExample("");
    setLat("");
    setLon("");
    setTz("");
    setOpen(false);
  }

  return (
    <div className="lagan-place-picker">
      <input type="hidden" name={`${prefix}Place`} value={effectiveId} />
      <input type="hidden" name={`${prefix}Lat`} value={lat} />
      <input type="hidden" name={`${prefix}Lon`} value={lon} />
      <Field label={m.countryLabel} htmlFor={`${prefix}-country`}>
        <select
          id={`${prefix}-country`}
          value={country}
          onChange={(event) => {
            const nextCountry = event.target.value;
            if (!nextCountry) {
              clearPlace();
              return;
            }
            const next =
              nextCountry === "United States"
                ? PLACES.find((place) => place.id === "etna-oh")
                : PLACES.find((place) => place.country === nextCountry);
            if (next) applyState(next.id);
          }}
        >
          <option value="">{lang === "hi" ? "देश चुनें" : lang === "ne" ? "देश छान्नुहोस्" : "Choose a country"}</option>
          {countries.map((item) => {
            const sample = PLACES.find((place) => place.country === item);
            return (
              <option key={item} value={item}>
                {lang === "en" ? item : sample?.countryNe}
              </option>
            );
          })}
        </select>
      </Field>
      <Field label={m.stateLabel} htmlFor={`${prefix}-state`}>
        <select
          id={`${prefix}-state`}
          value={stateId}
          disabled={!country}
          onChange={(event) => applyState(event.target.value)}
        >
          {places.map((place) => (
            <option key={place.id} value={place.id}>
              {lang === "en" ? place.city : place.cityNe}
            </option>
          ))}
        </select>
      </Field>
      <div
        className="lagan-field lagan-place-field"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
      >
        <label htmlFor={`${prefix}-city`}>{m.birthCityLabel}</label>
        <input
          id={`${prefix}-city`}
          type="search"
          autoComplete="off"
          disabled={!stateId}
          value={cityQuery}
          placeholder={example || m.cityPlaceholder}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setCityQuery(event.target.value);
            setCityId("");
            setOpen(true);
            if (stateId) {
              const place = placeById(stateId);
              setLat(String(place.latitude));
              setLon(String(place.longitude));
              setTz(place.timeZone);
            }
          }}
        />
        {open && hits.length ? (
          <ul id={`${prefix}-city-list`} className="lagan-place-list" role="listbox">
            {hits.map((hit) => (
              <li key={hit.id}>
                <button type="button" role="option" aria-selected={hit.id === cityId} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseCity(hit)}>
                  {hit.name}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <Field label={lang === "hi" ? "समय क्षेत्र" : lang === "ne" ? "समय क्षेत्र" : "Time zone"} htmlFor={`${prefix}-tz`}>
        <input id={`${prefix}-tz`} name={`${prefix}Tz`} value={tz} readOnly />
      </Field>
    </div>
  );
}
