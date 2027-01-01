"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DirectoryMap } from "@/components/DirectoryMap";
import { DirectoryViewToggle, writeDirectoryView } from "@/components/DirectoryViewToggle";
import { availableOnlineLabel, RegisteredCard } from "@/components/RegisteredCard";
import { readBlockedProviders } from "@/lib/blocked-providers";
import { messages } from "@/lib/i18n";
import type { PublicListing } from "@/lib/directory-listings";
import { directionsUrl, mapCopy, type MapMarker } from "@/lib/maps";
import type { LiveTemple } from "@/lib/osm-temples";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

type SearchResult = { source?: string; label?: string; temples: LiveTemple[]; registered?: PublicListing[]; virtual?: PublicListing[]; center?: { latitude: number; longitude: number } };

export function TempleSearch({ lang, placeId, initialView = "list" }: { lang: Lang; placeId: string; initialView?: "list" | "map" }) {
  const m = messages(lang);
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [cityId, setCityId] = useState(start.id);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [view, setView] = useState<"list" | "map">(initialView);
  const [desktop, setDesktop] = useState(false);
  const [blocked, setBlocked] = useState<string[]>([]);
  const requestId = useMemo(() => ({ current: 0 }), []);
  const countries = useMemo(() => countriesInOrder(), []);
  const cities = PLACES.filter((place) => place.country === country);

  async function runSearch(nextPlace = cityId, nextQuery = query) {
    const current = ++requestId.current;
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch(`/api/temples?place=${encodeURIComponent(nextPlace)}&q=${encodeURIComponent(nextQuery)}&lang=${lang}`);
      const payload = (await response.json()) as SearchResult;
      if (current !== requestId.current) return;
      if (!response.ok) {
        setFailed(true);
        setResult({ temples: [] });
        return;
      }
      setResult({ temples: payload.temples ?? [], source: payload.source, label: payload.label, registered: payload.registered ?? [], virtual: payload.virtual ?? [], center: payload.center });
    } catch {
      if (current !== requestId.current) return;
      setFailed(true);
      setResult({ temples: [] });
    } finally {
      if (current === requestId.current) setPending(false);
    }
  }

  useEffect(() => {
    const syncBlocked = () => setBlocked(readBlockedProviders());
    syncBlocked();
    window.addEventListener("mandav-blocked-providers", syncBlocked);
    return () => window.removeEventListener("mandav-blocked-providers", syncBlocked);
  }, []);

  useEffect(() => {
    const next = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
    setCountry(next.country);
    setCityId(next.id);
    void runSearch(next.id, "");
    // Search when the visitor's saved location changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");
    const sync = () => setDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const copy = mapCopy(lang);
  const markers = useMemo<MapMarker[]>(() => {
    const registeredMarkers = (result?.registered ?? []).flatMap((listing) =>
      listing.latitude != null && listing.longitude != null
        ? [{
            id: listing.id,
            name: listing.full_name,
            kind: "registered" as const,
            typeLabel: copy.registered,
            latitude: listing.latitude,
            longitude: listing.longitude,
            distanceLabel: listing.distance_label ?? "",
            href: `/temples/${listing.id}`,
          }]
        : [],
    );
    const osmMarkers = (result?.temples ?? []).map((temple) => ({
      id: temple.id,
      name: temple.name,
      kind: "osm" as const,
      typeLabel: temple.source === "osm" ? m.osmSource : m.verifiedFallback,
      latitude: temple.latitude,
      longitude: temple.longitude,
      distanceLabel: temple.distance_label,
      address: temple.address,
      directionsUrl: temple.mapsUrl || directionsUrl(temple.address),
    }));
    return [...registeredMarkers, ...osmMarkers];
  }, [copy.registered, m.osmSource, m.verifiedFallback, result]);
  const showList = view === "list" || desktop;
  const showMap = view === "map";

  function changeView(next: "list" | "map") {
    setView(next);
    writeDirectoryView(next);
  }

  return (
    <div className="grid gap-4">
      <form
        className="card grid gap-4 p-5 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          void runSearch();
        }}
      >
        <div className="field">
          <label htmlFor="temple_country">{m.countryLabel}</label>
          <select
            id="temple_country"
            value={country}
            onChange={(event) => {
              const nextCountry = event.target.value;
              setCountry(nextCountry);
              const first =
                nextCountry === "United States"
                  ? PLACES.find((place) => place.id === "etna-oh")
                  : PLACES.find((place) => place.country === nextCountry);
              if (first) {
                setCityId(first.id);
                void runSearch(first.id, query);
              }
            }}
          >
            {countries.map((item) => (
              <option key={item} value={item}>
                {lang === "en" ? item : PLACES.find((place) => place.country === item)?.countryNe}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="temple_city">{m.cityLabel}</label>
          <select
            id="temple_city"
            value={cityId}
            onChange={(event) => {
              setCityId(event.target.value);
              void runSearch(event.target.value, query);
            }}
          >
            {cities.map((place) => (
              <option key={place.id} value={place.id}>
                {lang === "en" ? place.city : place.cityNe}
              </option>
            ))}
          </select>
        </div>
        <div className="field md:col-span-2">
          <label htmlFor="temple_query">{m.areaQuery}</label>
          <div className="flex flex-wrap gap-2">
            <input
              id="temple_query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={m.areaQueryHint}
              className="min-w-0 flex-1"
            />
            <button className="btn btn-primary" type="submit">
              {m.searchTemples}
            </button>
          </div>
        </div>
      </form>
      {pending ? <p>{m.searching}</p> : null}
      {result?.label ? <p className="text-sm text-muted">{m.calculatedFor}: {result.label}</p> : null}
      {failed && !pending ? <p>{m.errorGeneric}</p> : null}
      {result && result.temples.length === 0 && !(result.registered?.length) && !(result.virtual?.length) && !pending && !failed ? <p>{m.noTemples}</p> : null}
      <DirectoryViewToggle lang={lang} view={view} onChange={changeView} />
      <div className={showMap && desktop ? "directory-split" : "grid gap-4"}>
        {showList ? (
          <div className="grid gap-4">
            {result?.registered?.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {result.registered.filter((listing) => !blocked.includes(listing.id)).map((listing) => (
                  <RegisteredCard key={listing.id} listing={listing} lang={lang} href={`/temples/${listing.id}`} />
                ))}
              </div>
            ) : null}
            {result?.virtual?.length ? (
              <div id="available-online">
                <h2 className="font-serif text-3xl text-indigo">{availableOnlineLabel(lang)}</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {result.virtual.filter((listing) => !blocked.includes(listing.id)).map((listing) => (
                    <RegisteredCard key={listing.id} listing={listing} lang={lang} href={`/temples/${listing.id}`} />
                  ))}
                </div>
              </div>
            ) : null}
            <div className="grid gap-4">
              {result?.temples.map((temple) => (
                <article key={temple.id} className="card p-5">
                  <h2 className="font-serif text-2xl text-indigo">{temple.name}</h2>
                  <p className="mt-1 text-sm text-muted">
                    {temple.city}, {temple.state}, {temple.country}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gold">{temple.source === "osm" ? m.osmSource : m.verifiedFallback}</p>
                  <p className="mt-3 leading-7">{temple.address}</p>
                  <p className="mt-2 text-sm">
                    {m.distance}: {temple.distance_label}
                  </p>
                  {temple.phone ? <p className="mt-1 text-sm">{temple.phone}</p> : null}
                  {temple.hours ? (
                    <p className="mt-1 text-sm">
                      {m.openingHours}: {temple.hours}
                    </p>
                  ) : null}
                  <p className="mt-2 flex flex-wrap gap-3 text-sm">
                    {temple.website ? (
                      <a href={temple.website} rel="noreferrer" target="_blank">
                        {m.website}
                      </a>
                    ) : null}
                    <a href={temple.mapsUrl} rel="noreferrer" target="_blank">
                      {m.openMaps}
                    </a>
                    <a href={temple.osmUrl} rel="noreferrer" target="_blank">
                      {m.viewOnMap}
                    </a>
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
        {showMap ? (
          <DirectoryMap
            lang={lang}
            center={result?.center ?? null}
            markers={markers}
            virtualCount={result?.virtual?.length ?? 0}
            onShowOnline={() => {
              changeView("list");
              window.setTimeout(() => document.getElementById("available-online")?.scrollIntoView({ behavior: "smooth" }), 50);
            }}
          />
        ) : null}
      </div>
      <p>
        <Link className="btn btn-ghost" href="/register/temple">{lang === "hi" ? "मंदिर पंजीकरण" : lang === "ne" ? "मन्दिर दर्ता" : "Register a temple"}</Link>
      </p>
    </div>
  );
}
