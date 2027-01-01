"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DirectoryMap } from "@/components/DirectoryMap";
import { DirectoryViewToggle, writeDirectoryView } from "@/components/DirectoryViewToggle";
import { JyotishCard } from "@/components/JyotishCard";
import { PanditCard } from "@/components/PanditCard";
import { availableOnlineLabel, RegisteredCard } from "@/components/RegisteredCard";
import { readBlockedProviders } from "@/lib/blocked-providers";
import type { publicJyotish } from "@/lib/directory";
import type { PublicListing } from "@/lib/directory-listings";
import { RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import { messages } from "@/lib/i18n";
import type { LiveTemple } from "@/lib/osm-temples";
import type { publicPandit } from "@/lib/pandits";
import { directionsUrl, mapCopy, type MapMarker } from "@/lib/maps";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function LocalDirectory({
  lang,
  placeId,
  kind,
  initialView = "list",
}: {
  lang: Lang;
  placeId: string;
  kind: "jyotish" | "pandit";
  initialView?: "list" | "map";
}) {
  const m = messages(lang);
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [cityId, setCityId] = useState(start.id);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const requestId = useMemo(() => ({ current: 0 }), []);
  const [temples, setTemples] = useState<LiveTemple[]>([]);
  const [jyotish, setJyotish] = useState<ReturnType<typeof publicJyotish>[]>([]);
  const [pandits, setPandits] = useState<ReturnType<typeof publicPandit>[]>([]);
  const [registeredRows, setRegisteredRows] = useState<PublicListing[]>([]);
  const [virtualRows, setVirtualRows] = useState<PublicListing[]>([]);
  const [center, setCenter] = useState<{ latitude: number; longitude: number } | null>(null);
  const [view, setView] = useState<"list" | "map">(initialView);
  const [desktop, setDesktop] = useState(false);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [filter, setFilter] = useState("any");
  const countries = useMemo(() => countriesInOrder(), []);
  const cities = PLACES.filter((place) => place.country === country);

  async function runSearch(nextPlace = cityId, nextQuery = query, nextFilter = filter) {
    const current = ++requestId.current;
    setPending(true);
    setFailed(false);
    try {
      const peopleUrl = kind === "jyotish"
        ? `/api/jyotish?place=${encodeURIComponent(nextPlace)}&mode=any&service=${encodeURIComponent(nextFilter)}&q=${encodeURIComponent(nextQuery)}&lang=${lang}`
        : `/api/pandits?place=${encodeURIComponent(nextPlace)}&mode=any&ritual=${encodeURIComponent(nextFilter)}&q=${encodeURIComponent(nextQuery)}&lang=${lang}`;
      const [placeResponse, peopleResponse] = await Promise.all([
        fetch(`/api/places/search?place=${encodeURIComponent(nextPlace)}&q=${encodeURIComponent(nextQuery)}`),
        fetch(peopleUrl),
      ]);
      const placePayload = (await placeResponse.json()) as { temples?: LiveTemple[] };
      const peoplePayload = (await peopleResponse.json()) as {
        profiles?: ReturnType<typeof publicJyotish>[] | ReturnType<typeof publicPandit>[];
        registered?: PublicListing[];
        virtual?: PublicListing[];
        center?: { latitude: number; longitude: number };
      };
      if (current !== requestId.current) return;
      if (!placeResponse.ok) setFailed(true);
      setTemples(placeResponse.ok ? (placePayload.temples ?? []) : []);
      setRegisteredRows(peoplePayload.registered ?? []);
      setVirtualRows(peoplePayload.virtual ?? []);
      setCenter(peoplePayload.center ?? null);
      if (kind === "jyotish") setJyotish((peoplePayload.profiles as ReturnType<typeof publicJyotish>[]) ?? []);
      else setPandits((peoplePayload.profiles as ReturnType<typeof publicPandit>[]) ?? []);
    } catch {
      if (current !== requestId.current) return;
      setFailed(true);
      setTemples([]);
      setJyotish([]);
      setPandits([]);
      setRegisteredRows([]);
      setVirtualRows([]);
      setCenter(null);
    } finally {
      if (current === requestId.current) setPending(false);
    }
  }

  useEffect(() => {
    const next = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
    setCountry(next.country);
    setCityId(next.id);
    void runSearch(next.id, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, kind]);

  useEffect(() => {
    const syncBlocked = () => setBlocked(readBlockedProviders());
    syncBlocked();
    window.addEventListener("mandav-blocked-providers", syncBlocked);
    return () => window.removeEventListener("mandav-blocked-providers", syncBlocked);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");
    const sync = () => setDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const registered = kind === "jyotish" ? jyotish.length : pandits.length;
  const copy = mapCopy(lang);
  const profileHref = (id: string) => (kind === "pandit" ? `/pandits/${id}` : `/jyotish/${id}`);
  const markers = useMemo<MapMarker[]>(() => {
    const registeredMarkers = registeredRows.flatMap((listing) =>
      listing.latitude != null && listing.longitude != null
        ? [{
            id: listing.id,
            name: listing.full_name,
            kind: "registered" as const,
            typeLabel: copy.registered,
            latitude: listing.latitude,
            longitude: listing.longitude,
            distanceLabel: listing.distance_label ?? "",
            href: kind === "pandit" ? `/pandits/${listing.id}` : `/jyotish/${listing.id}`,
          }]
        : [],
    );
    const osmMarkers = temples.map((temple) => ({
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
  }, [copy.registered, kind, m.osmSource, m.verifiedFallback, registeredRows, temples]);

  const showList = view === "list" || desktop;
  const showMap = view === "map";

  function changeView(next: "list" | "map") {
    setView(next);
    writeDirectoryView(next);
  }

  return (
    <div className="grid gap-6">
      <form
        className="card grid gap-4 p-5 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          void runSearch();
        }}
      >
        <div className="field">
          <label htmlFor={`${kind}_country`}>{m.countryLabel}</label>
          <select
            id={`${kind}_country`}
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
          <label htmlFor={`${kind}_city`}>{m.cityLabel}</label>
          <select
            id={`${kind}_city`}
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
          <label htmlFor={`${kind}_filter`}>{kind === "pandit" ? (lang === "hi" ? "कर्म" : lang === "ne" ? "कर्मकाण्ड" : "Ritual") : lang === "hi" ? "सेवा" : lang === "ne" ? "सेवा" : "Service"}</label>
          <select
            id={`${kind}_filter`}
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              void runSearch(cityId, query, event.target.value);
            }}
          >
            <option value="any">{lang === "hi" ? "सभी" : lang === "ne" ? "सबै" : "Any"}</option>
            {(kind === "pandit" ? RITUAL_OPTIONS : SERVICE_OPTIONS).map(([key, en, nepali]) => (
              <option key={key} value={key}>{lang === "en" ? en : nepali}</option>
            ))}
          </select>
        </div>
        <div className="field md:col-span-2">
          <label htmlFor={`${kind}_query`}>{m.areaQuery}</label>
          <div className="flex flex-wrap gap-2">
            <input id={`${kind}_query`} value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1" />
            <button className="btn btn-primary" type="submit">
              {m.searchArea}
            </button>
          </div>
        </div>
      </form>

      {pending ? <p>{m.searching}</p> : null}
      {failed && !pending ? <p>{m.errorGeneric}</p> : null}

      <DirectoryViewToggle lang={lang} view={view} onChange={changeView} />

      <div className={showMap && desktop ? "directory-split" : "grid gap-6"}>
        {showList ? (
          <div className="grid gap-6">
            {registeredRows.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {registeredRows.filter((listing) => !blocked.includes(listing.id)).map((listing) => (
                  <RegisteredCard key={listing.id} listing={listing} lang={lang} href={profileHref(listing.id)} />
                ))}
              </div>
            ) : null}

            {virtualRows.length ? (
              <div id="available-online">
                <h2 className="font-serif text-3xl text-indigo">{availableOnlineLabel(lang)}</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {virtualRows.filter((listing) => !blocked.includes(listing.id)).map((listing) => (
                    <RegisteredCard key={listing.id} listing={listing} lang={lang} href={profileHref(listing.id)} />
                  ))}
                </div>
              </div>
            ) : null}
            {kind === "jyotish" ? (
              <div className="grid gap-4">
                {jyotish.map((profile) => (
                  <JyotishCard key={profile.id} profile={profile} lang={lang} />
                ))}
              </div>
            ) : (
              <div className="grid gap-4">
                {pandits.map((profile) => (
                  <PanditCard key={profile.id} profile={profile} lang={lang} />
                ))}
              </div>
            )}
            {registered === 0 && !pending ? <p>{m.noRegisteredYet}</p> : null}
            <div>
              <h2 className="font-serif text-3xl text-indigo">{kind === "pandit" ? m.templePriest : m.localCenters}</h2>
              <p className="mt-2 text-sm text-muted">{m.osmSource}</p>
              <div className="mt-4 grid gap-4">
                {temples.map((temple) => (
                  <article key={temple.id} className="card p-5">
                    <h3 className="font-serif text-2xl text-indigo">{temple.name}</h3>
                    <p className="mt-1 text-sm font-semibold text-gold">{kind === "pandit" ? m.templePriest : m.localCenters}</p>
                    <p className="mt-3 leading-7">{temple.address}</p>
                    <p className="mt-2 text-sm">
                      {m.distance}: {temple.distance_label}
                    </p>
                    {temple.phone ? <p className="mt-1 text-sm">{temple.phone}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {temple.website ? (
                        <a className="btn btn-ghost" href={temple.website} rel="noreferrer" target="_blank">
                          {m.website}
                        </a>
                      ) : null}
                      <Link
                        className="btn btn-primary"
                        href={kind === "pandit" ? `/pandits/book?match=1&place=${encodeURIComponent(cityId)}` : `/book?match=1&place=${encodeURIComponent(cityId)}`}
                      >
                        {kind === "pandit" ? m.requestPanditVia : m.requestJyotishMatch}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ) : null}
        {showMap ? (
          <DirectoryMap
            lang={lang}
            center={center}
            markers={markers}
            virtualCount={virtualRows.length}
            onShowOnline={() => {
              changeView("list");
              window.setTimeout(() => document.getElementById("available-online")?.scrollIntoView({ behavior: "smooth" }), 50);
            }}
          />
        ) : null}
      </div>

      <div className="card p-5">
        <h2 className="font-serif text-2xl text-indigo">{kind === "pandit" ? m.requestPanditMatch : m.requestJyotishMatch}</h2>
        <p className="mt-2 leading-7 text-muted">{m.mediatorLead}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="btn btn-primary" href={kind === "pandit" ? `/pandits/book?match=1&place=${encodeURIComponent(cityId)}` : `/book?match=1&place=${encodeURIComponent(cityId)}`}>
            {kind === "pandit" ? m.requestPanditMatch : m.requestJyotishMatch}
          </Link>
          <Link className="btn btn-ghost" href={kind === "pandit" ? "/register/pandit" : "/register/jyotish"}>
            {kind === "pandit" ? (lang === "hi" ? "पंडित पंजीकरण" : lang === "ne" ? "पण्डित दर्ता" : "Register as a pandit") : lang === "hi" ? "ज्योतिष पंजीकरण" : lang === "ne" ? "ज्योतिष दर्ता" : "Register as a Jyotish"}
          </Link>
        </div>
      </div>
    </div>
  );
}
