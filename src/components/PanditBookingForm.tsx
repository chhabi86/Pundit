"use client";

import { useEffect, useMemo, useState } from "react";
import { messages } from "@/lib/i18n";
import type { publicPandit } from "@/lib/pandits";
import { PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";
import { PanditCard } from "./PanditCard";

type MatchResult = { scope: "city" | "country" | "none"; profiles: ReturnType<typeof publicPandit>[] };

const RITUAL_OPTIONS = [
  ["puja", "ritualPuja"],
  ["bratabandha", "ritualBratabandha"],
  ["wedding", "ritualWedding"],
  ["griha-pravesh", "ritualGriha"],
  ["shraddha", "ritualShraddha"],
  ["satyanarayan", "ritualSatya"],
] as const;

export function PanditBookingForm({
  lang,
  placeId,
  initialPanditId,
  defaultDate,
}: {
  lang: Lang;
  placeId: string;
  initialPanditId?: string;
  defaultDate: string;
}) {
  const m = messages(lang);
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [cityId, setCityId] = useState(start.id);
  const [mode, setMode] = useState<"in_person" | "virtual">("in_person");
  const [ritual, setRitual] = useState("satyanarayan");
  const [matches, setMatches] = useState<MatchResult | null>(null);
  const [panditId, setPanditId] = useState(initialPanditId ?? "");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotState, setSlotState] = useState<"idle" | "loading" | "ready">("idle");
  const [time, setTime] = useState("");
  const [confirmation, setConfirmation] = useState<{ name: string; address: string; mode: string } | null>(null);

  const countries = useMemo(() => [...new Set(PLACES.map((place) => place.country))], []);
  const cities = PLACES.filter((place) => place.country === country);
  const chosen = matches?.profiles.find((profile) => profile.id === panditId) ?? null;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/pandits?place=${encodeURIComponent(cityId)}&mode=${mode}&ritual=${encodeURIComponent(ritual)}`)
      .then((response) => response.json())
      .then((payload: MatchResult) => {
        if (cancelled) return;
        setMatches(payload);
        setPanditId((current) => (payload.profiles.some((profile) => profile.id === current) ? current : ""));
      })
      .catch(() => {
        if (!cancelled) setMatches({ scope: "none", profiles: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [cityId, mode, ritual]);

  useEffect(() => {
    if (!date || !panditId) {
      setSlots([]);
      setSlotState("idle");
      setTime("");
      return;
    }
    let cancelled = false;
    setSlotState("loading");
    fetch(`/api/slots?date=${encodeURIComponent(date)}${panditId === "match" ? "" : `&pandit=${encodeURIComponent(panditId)}`}`)
      .then((response) => response.json())
      .then((payload: { slots?: string[] }) => {
        if (cancelled) return;
        setSlots(payload.slots ?? []);
        setSlotState("ready");
        setTime("");
      })
      .catch(() => {
        if (cancelled) return;
        setSlots([]);
        setSlotState("ready");
      });
    return () => {
      cancelled = true;
    };
  }, [date, panditId]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!panditId || !time) return;
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/forms/book-pandit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...data,
        preferred_time: time,
        pandit_id: panditId,
        visit_mode: mode,
        client_place_id: cityId,
        ritual,
        lang,
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      pandit?: { name: string; address: string };
    };
    if (!response.ok) {
      setStatus("error");
      setError(payload.error || m.errorGeneric);
      return;
    }
    setConfirmation({
      name: payload.pandit?.name || chosen?.name || "",
      address: payload.pandit?.address || chosen?.address || "",
      mode,
    });
    setStatus("done");
    form.reset();
  }

  if (status === "done" && confirmation) {
    return (
      <div className="card p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{m.panditSuccessTitle}</h2>
        <p className="mt-3 leading-7">
          {m.matchedPandit}: {confirmation.name}
        </p>
        {confirmation.mode === "in_person" && confirmation.address ? (
          <p className="mt-2 leading-7">
            {m.addressVisit}: {confirmation.address}
          </p>
        ) : (
          <p className="mt-2 leading-7">{m.meetingLater}</p>
        )}
        <h3 className="mt-4 font-serif text-2xl text-indigo">{m.nextSteps}</h3>
        <p className="mt-2 leading-7">{confirmation.mode === "virtual" ? m.panditSuccessOnline : m.panditSuccess}</p>
        <button type="button" className="btn btn-primary mt-5" onClick={() => setStatus("idle")}>
          {m.anotherBooking}
        </button>
      </div>
    );
  }

  return (
    <form className="card relative grid gap-4 p-6" onSubmit={onSubmit} noValidate>
      <div className="hp" aria-hidden="true">
        <label htmlFor="company_website">Website</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="ritual">{m.ritual}</label>
        <select id="ritual" value={ritual} onChange={(event) => setRitual(event.target.value)}>
          {RITUAL_OPTIONS.map(([value, key]) => (
            <option key={value} value={value}>
              {m[key]}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="field">
        <legend className="label">{m.visitMode}</legend>
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2">
            <input type="radio" name="visit_mode_ui" checked={mode === "in_person"} onChange={() => setMode("in_person")} />
            {m.modeInPerson}
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="visit_mode_ui" checked={mode === "virtual"} onChange={() => setMode("virtual")} />
            {m.modeVirtual}
          </label>
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="pandit_country">{m.countryLabel}</label>
          <select
            id="pandit_country"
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
          <label htmlFor="pandit_city">{m.cityLabel}</label>
          <select id="pandit_city" value={cityId} onChange={(event) => setCityId(event.target.value)}>
            {cities.map((place) => (
              <option key={place.id} value={place.id}>
                {lang === "ne" ? place.cityNe : place.city}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <h2 className="font-serif text-2xl text-indigo">{m.matchingPandits}</h2>
        {matches?.scope === "country" ? <p className="mt-2 text-sm text-muted">{m.panditCountryFallback}</p> : null}
        {matches && matches.profiles.length === 0 ? <p className="mt-2 text-sm text-muted">{m.noLocalPandit}</p> : null}
        <button
          type="button"
          className={panditId === "match" ? "btn btn-primary mt-3" : "btn btn-gold mt-3"}
          aria-pressed={panditId === "match"}
          onClick={() => setPanditId("match")}
        >
          {m.matchOption}
        </button>
        <div className="mt-3 grid gap-3">
          {matches?.profiles.map((profile) => (
            <PanditCard
              key={profile.id}
              profile={profile}
              lang={lang}
              action={
                <button
                  type="button"
                  className={panditId === profile.id ? "btn btn-primary" : "btn btn-gold"}
                  aria-pressed={panditId === profile.id}
                  onClick={() => setPanditId(profile.id)}
                >
                  {panditId === profile.id ? m.chosenJyotish : m.choosePandit}
                </button>
              }
            />
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="preferred_date">{m.preferredDate}</label>
          <input
            id="preferred_date"
            name="preferred_date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <div className="field">
          <span className="label" id="pandit-slot-label">
            {m.chooseSlot}
          </span>
          {!panditId || !date ? <p className="hint">{m.pickDateFirst}</p> : null}
          {slotState === "loading" ? <p className="hint">{m.loadingSlots}</p> : null}
          {slotState === "ready" && slots.length === 0 ? <p className="hint">{m.noSlots}</p> : null}
          {slots.length > 0 ? (
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="pandit-slot-label">
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`rounded-full border px-3 py-1.5 text-sm ${time === slot ? "border-indigo bg-indigo text-white" : "border-line bg-white"}`}
                  aria-pressed={time === slot}
                  onClick={() => setTime(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="field">
        <label htmlFor="name">{m.name}</label>
        <input id="name" name="name" required maxLength={120} autoComplete="name" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="email">{m.email}</label>
          <input id="email" name="email" type="email" maxLength={160} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="phone">{m.phone}</label>
          <input id="phone" name="phone" type="tel" maxLength={24} autoComplete="tel" />
        </div>
      </div>
      <p className="hint">{m.contactHint}</p>
      <div className="field">
        <label htmlFor="notes">
          {m.notes} <span className="hint">({m.optional})</span>
        </label>
        <textarea id="notes" name="notes" maxLength={2000} />
      </div>
      {status === "error" ? (
        <p className="text-sm text-[#b4532a]" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-primary" type="submit" disabled={status === "sending" || !time || !panditId}>
        {status === "sending" ? m.sending : m.submitBooking}
      </button>
    </form>
  );
}
