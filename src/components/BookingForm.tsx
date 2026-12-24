"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";
import { messages } from "@/lib/i18n";

export function BookingForm({ lang }: { lang: Lang }) {
  const m = messages(lang);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [slotState, setSlotState] = useState<"idle" | "loading" | "ready">("idle");
  const [time, setTime] = useState("");

  useEffect(() => {
    if (!date) {
      setSlots([]);
      setSlotState("idle");
      setTime("");
      return;
    }
    let cancelled = false;
    setSlotState("loading");
    fetch(`/api/slots?date=${encodeURIComponent(date)}`)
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
  }, [date]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/appointments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...data, preferred_time: time, lang }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setError(payload.error || m.errorGeneric);
      return;
    }
    setStatus("done");
    form.reset();
    setDate("");
    setTime("");
  }

  if (status === "done") {
    return (
      <div className="card p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{m.bookingSuccessTitle}</h2>
        <p className="mt-3 leading-7">{m.bookingSuccess}</p>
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
      <div className="field">
        <label htmlFor="consultation_type">{m.consultationType}</label>
        <select id="consultation_type" name="consultation_type" required defaultValue="reading">
          <option value="reading">{m.typeReading}</option>
          <option value="written">{m.typeWritten}</option>
          <option value="compatibility">{m.typeCompatibility}</option>
          <option value="other">{m.typeOther}</option>
        </select>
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
          {!date ? <p className="hint">{m.pickDateFirst}</p> : null}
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
      <button className="btn btn-primary" type="submit" disabled={status === "sending" || !time}>
        {status === "sending" ? m.sending : m.submitBooking}
      </button>
    </form>
  );
}
