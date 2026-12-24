"use client";

import { useEffect, useMemo, useState } from "react";
import type { publicJyotish } from "@/lib/directory";
import { messages } from "@/lib/i18n";
import { PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";
import { JyotishCard } from "./JyotishCard";

type MatchResult = { scope: "city" | "country" | "none"; profiles: ReturnType<typeof publicJyotish>[] };

export function BookingForm({
  lang,
  placeId,
  initialJyotishId,
}: {
  lang: Lang;
  placeId: string;
  initialJyotishId?: string;
}) {
  const m = messages(lang);
  const start = PLACES.find((place) => place.id === placeId) ?? PLACES[0];
  const [country, setCountry] = useState(start.country);
  const [cityId, setCityId] = useState(start.id);
  const [mode, setMode] = useState<"in_person" | "virtual">("in_person");
  const [matches, setMatches] = useState<MatchResult | null>(null);
  const [jyotishId, setJyotishId] = useState(initialJyotishId ?? "");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [slotState, setSlotState] = useState<"idle" | "loading" | "ready">("idle");
  const [time, setTime] = useState("");
  const [confirmation, setConfirmation] = useState<{
    name: string;
    address: string;
    mode: string;
  } | null>(null);

  const countries = useMemo(() => [...new Set(PLACES.map((place) => place.country))], []);
  const cities = PLACES.filter((place) => place.country === country);
  const chosen = matches?.profiles.find((profile) => profile.id === jyotishId) ?? null;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/jyotish?place=${encodeURIComponent(cityId)}&mode=${mode}`)
      .then((response) => response.json())
      .then((payload: MatchResult) => {
        if (cancelled) return;
        setMatches(payload);
        setJyotishId((current) => (payload.profiles.some((profile) => profile.id === current) ? current : ""));
      })
      .catch(() => {
        if (!cancelled) setMatches({ scope: "none", profiles: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [cityId, mode]);

  useEffect(() => {
    if (!date || !jyotishId) {
      setSlots([]);
      setSlotState("idle");
      setTime("");
      return;
    }
    let cancelled = false;
    setSlotState("loading");
    fetch(`/api/slots?date=${encodeURIComponent(date)}${jyotishId === "match" ? "" : `&jyotish=${encodeURIComponent(jyotishId)}`}`)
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
  }, [date, jyotishId]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!jyotishId || !time) return;
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/appointments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...data,
        preferred_time: time,
        jyotish_id: jyotishId,
        visit_mode: mode,
        client_place_id: cityId,
        lang,
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      jyotish?: { name: string; address: string };
    };
    if (!response.ok) {
      setStatus("error");
      setError(payload.error || m.errorGeneric);
      return;
    }
    setConfirmation({
      name: payload.jyotish?.name || chosen?.name || "",
      address: payload.jyotish?.address || chosen?.address || "",
      mode,
    });
    setStatus("done");
    form.reset();
  }

  if (status === "done" && confirmation) {
    return (
      <div className="card p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{m.bookingSuccessTitle}</h2>
        <p className="mt-3 leading-7">
          {m.matchedWith}: {confirmation.name}
        </p>
        {confirmation.mode === "in_person" && confirmation.address ? (
          <p className="mt-2 leading-7">
            {m.addressVisit}: {confirmation.address}
          </p>
        ) : (
          <p className="mt-2 leading-7">{m.meetingLater}</p>
        )}
        <h3 className="mt-4 font-serif text-2xl text-indigo">{m.nextSteps}</h3>
        <p className="mt-2 leading-7">{confirmation.mode === "virtual" ? m.bookingSuccessOnline : m.bookingSuccess}</p>
        <button
          type="button"
          className="btn btn-primary mt-5"
          onClick={() => {
            setStatus("idle");
            setConfirmation(null);
            setDate("");
            setTime("");
          }}
        >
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
        <label htmlFor="consultation_type">{m.consultationType}</label>
        <select id="consultation_type" name="consultation_type" required defaultValue="reading">
          <option value="reading">{m.typeReading}</option>
          <option value="written">{m.typeWritten}</option>
          <option value="compatibility">{m.typeCompatibility}</option>
          <option value="other">{m.typeOther}</option>
        </select>
      </div>
      <fieldset className="field">
        <legend className="label">{m.visitMode}</legend>
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="visit_mode_ui"
              checked={mode === "in_person"}
              onChange={() => setMode("in_person")}
            />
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
          <label htmlFor="book_country">{m.countryLabel}</label>
          <select
            id="book_country"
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
          <label htmlFor="book_city">{m.cityLabel}</label>
          <select id="book_city" value={cityId} onChange={(event) => setCityId(event.target.value)}>
            {cities.map((place) => (
              <option key={place.id} value={place.id}>
                {lang === "ne" ? place.cityNe : place.city}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <h2 className="font-serif text-2xl text-indigo">{m.matchingJyotish}</h2>
        {matches?.scope === "country" ? <p className="mt-2 text-sm text-muted">{m.countryFallback}</p> : null}
        {matches && matches.profiles.length === 0 ? <p className="mt-2 text-sm text-muted">{m.noLocalJyotish}</p> : null}
        <button
          type="button"
          className={jyotishId === "match" ? "btn btn-primary mt-3" : "btn btn-gold mt-3"}
          aria-pressed={jyotishId === "match"}
          onClick={() => setJyotishId("match")}
        >
          {m.matchOption}
        </button>
        <div className="mt-3 grid gap-3">
          {matches?.profiles.map((profile) => (
            <JyotishCard
              key={profile.id}
              profile={profile}
              lang={lang}
              action={
                <button
                  type="button"
                  className={jyotishId === profile.id ? "btn btn-primary" : "btn btn-gold"}
                  aria-pressed={jyotishId === profile.id}
                  onClick={() => setJyotishId(profile.id)}
                >
                  {jyotishId === profile.id ? m.chosenJyotish : m.chooseJyotish}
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
          <span className="label" id="slot-label">
            {m.chooseSlot}
          </span>
          {!jyotishId || !date ? <p className="hint">{m.pickDateFirst}</p> : null}
          {slotState === "loading" ? <p className="hint">{m.loadingSlots}</p> : null}
          {slotState === "ready" && slots.length === 0 ? <p className="hint">{m.noSlots}</p> : null}
          {slots.length > 0 ? (
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="slot-label">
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
          <input type="hidden" name="preferred_time" value={time} />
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
      <div className="grid gap-4 md:grid-cols-3">
        <div className="field">
          <label htmlFor="birth_date">{m.birthDate}</label>
          <input id="birth_date" name="birth_date" type="date" required />
        </div>
        <div className="field">
          <label htmlFor="birth_time">
            {m.birthTime} <span className="hint">({m.optional})</span>
          </label>
          <input id="birth_time" name="birth_time" type="time" />
        </div>
        <div className="field">
          <label htmlFor="birth_place">{m.birthPlace}</label>
          <input id="birth_place" name="birth_place" required maxLength={160} />
        </div>
      </div>
      <p className="hint">{m.placeHint}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="field">
          <label htmlFor="birth_latitude">{m.latitude}</label>
          <input id="birth_latitude" name="birth_latitude" type="number" step="0.0001" defaultValue="39.9667" />
        </div>
        <div className="field">
          <label htmlFor="birth_longitude">{m.longitude}</label>
          <input id="birth_longitude" name="birth_longitude" type="number" step="0.0001" defaultValue="-82.7341" />
        </div>
        <div className="field">
          <label htmlFor="birth_utc_offset">{m.utcOffset}</label>
          <input id="birth_utc_offset" name="birth_utc_offset" type="number" defaultValue="-300" />
        </div>
      </div>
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
      <button className="btn btn-primary" type="submit" disabled={status === "sending" || !time || !jyotishId}>
        {status === "sending" ? m.sending : m.submitBooking}
      </button>
    </form>
  );
}
