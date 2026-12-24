"use client";

import { useEffect, useMemo, useState } from "react";
import { messages } from "@/lib/i18n";
import { PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";
import type { TempleResult } from "@/lib/temples";
import { safeHttpUrl } from "@/lib/validate";

type SearchResult = { scope: "nearby" | "country" | "none"; temples: TempleResult[] };

export function TempleSearch({ lang, placeId }: { lang: Lang; placeId: string }) {
  const m = messages(lang);
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [cityId, setCityId] = useState(start.id);
  const [result, setResult] = useState<SearchResult | null>(null);
  const countries = useMemo(() => [...new Set(PLACES.map((place) => place.country))], []);
  const cities = PLACES.filter((place) => place.country === country);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/temples?place=${encodeURIComponent(cityId)}`)
      .then((response) => response.json())
      .then((payload: SearchResult) => {
        if (!cancelled) setResult(payload);
      })
      .catch(() => {
        if (!cancelled) setResult({ scope: "none", temples: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [cityId]);

  return (
    <div className="grid gap-4">
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <div className="field">
          <label htmlFor="temple_country">{m.countryLabel}</label>
          <select
            id="temple_country"
            value={country}
            onChange={(event) => {
              const nextCountry = event.target.value;
              setCountry(nextCountry);
              const first = PLACES.find((place) => place.country === nextCountry);
              if (first) setCityId(first.id);
            }}
          >
            {countries.map((item) => (
              <option key={item} value={item}>
                {lang === "ne" ? PLACES.find((place) => place.country === item)?.countryNe : item}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="temple_city">{m.cityLabel}</label>
          <select id="temple_city" value={cityId} onChange={(event) => setCityId(event.target.value)}>
            {cities.map((place) => (
              <option key={place.id} value={place.id}>
                {lang === "ne" ? place.cityNe : place.city}
              </option>
            ))}
          </select>
        </div>
      </div>
      {result?.scope === "country" ? <p className="text-sm text-muted">{m.templeCountryFallback}</p> : null}
      {result && result.temples.length === 0 ? <p>{m.noTemples}</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {result?.temples.map((temple) => (
          <article key={temple.id} className="card p-5">
            <h2 className="font-serif text-2xl text-indigo">{temple.name}</h2>
            <p className="mt-1 text-sm text-muted">
              {temple.city}, {temple.country}
            </p>
            {temple.featured ? <p className="mt-1 text-sm font-semibold text-gold">{m.featured}</p> : null}
            {temple.is_sample ? <p className="mt-1 text-sm text-gold">{m.sampleTemple}</p> : null}
            <p className="mt-3 leading-7">{temple.address}</p>
            {temple.distance_label ? (
              <p className="mt-2 text-sm">
                {m.distance}: {temple.distance_label}
              </p>
            ) : null}
            {temple.phone ? <p className="mt-1 text-sm">{temple.phone}</p> : null}
            {safeHttpUrl(temple.website) ? (
              <p className="mt-1 text-sm">
                <a href={safeHttpUrl(temple.website) ?? undefined} rel="noreferrer">
                  {m.website}
                </a>
              </p>
            ) : null}
            {temple.notes ? <p className="mt-2 text-sm leading-6 text-muted">{temple.notes}</p> : null}
          </article>
        ))}
      </div>
    </div>
  );
}
