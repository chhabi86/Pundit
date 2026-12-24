"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { placeById } from "@/lib/places";

export type AppointmentRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  birth_date: string;
  birth_time: string | null;
  birth_place: string;
  preferred_date: string;
  preferred_time: string;
  consultation_type: string;
  notes: string | null;
  status: string;
  horoscope_text: string | null;
  horoscope_shared: boolean;
  share_token: string | null;
  is_sample: boolean;
  jyotish_id: string | null;
  visit_mode: string | null;
  client_place_id: string | null;
  meeting_link: string | null;
  jyotish_name: string | null;
  jyotish_address: string | null;
  quoted_fee: number | null;
  commission_percent: number | null;
  commission_amount: number | null;
};

export function AppointmentManager({
  rows,
  jyotish,
}: {
  rows: AppointmentRow[];
  jyotish: { id: string; name: string; status: string }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [saved, setSaved] = useState("");

  async function save(form: HTMLFormElement, id: string) {
    setBusy(id);
    const data = new FormData(form);
    await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id,
        status: String(data.get("status")),
        horoscope_text: String(data.get("horoscope_text") ?? ""),
        horoscope_shared: data.get("horoscope_shared") === "on",
        jyotish_id: String(data.get("jyotish_id") ?? ""),
        meeting_link: String(data.get("meeting_link") ?? ""),
        quoted_fee: String(data.get("quoted_fee") ?? ""),
        commission_percent: String(data.get("commission_percent") ?? ""),
      }),
    });
    setBusy("");
    setSaved(id);
    router.refresh();
  }

  async function fillKundli(id: string) {
    setBusy(id);
    const response = await fetch("/api/admin/kundli", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const payload = (await response.json().catch(() => ({}))) as { text?: string };
    const field = document.getElementById(`horoscope-${id}`) as HTMLTextAreaElement | null;
    if (response.ok && payload.text && field) field.value = payload.text;
    setBusy("");
  }

  async function remove(id: string) {
    setBusy(id);
    await fetch("/api/admin/appointments", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setBusy("");
    router.refresh();
  }

  if (rows.length === 0) return <p className="card p-5">No appointments yet.</p>;

  return (
    <div className="grid gap-4">
      {rows.map((row) => (
        <article key={row.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-indigo">{row.name}</h2>
              <p className="text-sm text-muted">
                {row.consultation_type} · {row.visit_mode === "virtual" ? "Online" : row.visit_mode === "in_person" ? "In person" : "visit not set"} · {row.preferred_date} {row.preferred_time} · {row.status}
                {row.is_sample ? " · sample" : ""}
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => remove(row.id)} disabled={busy === row.id}>
              Delete
            </button>
          </div>
          <p className="mt-3 text-sm leading-6">
            {row.email || "No email"} · {row.phone || "No phone"}
            <br />
            Born {row.birth_date} {row.birth_time || ""} · {row.birth_place}
          </p>
          <p className="mt-2 text-sm leading-6">
            Client city: {row.client_place_id ? `${placeById(row.client_place_id).city}, ${placeById(row.client_place_id).country}` : "not set"}
            <br />
            Matched Jyotish: {row.jyotish_name || "not assigned"}
            {row.visit_mode === "in_person" && row.jyotish_address ? (
              <>
                <br />
                Visit address: {row.jyotish_address}
              </>
            ) : null}
            {row.visit_mode === "virtual" ? (
              <>
                <br />
                Meeting link: {row.meeting_link || "not added yet"}
              </>
            ) : null}
          </p>
          {row.notes ? <p className="mt-2 leading-7">{row.notes}</p> : null}
          {row.horoscope_shared && row.share_token ? (
            <p className="mt-2 text-sm">
              Share link: <a href={`/horoscope/${row.share_token}`}>/horoscope/{row.share_token}</a>
            </p>
          ) : null}
          <form
            className="mt-4 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void save(event.currentTarget, row.id);
            }}
          >
            <div className="field max-w-xs">
              <label htmlFor={`status-${row.id}`}>Status</label>
              <select id={`status-${row.id}`} name="status" defaultValue={row.status}>
                <option value="requested">Requested</option>
                <option value="matched">Matched</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="field max-w-md">
              <label htmlFor={`jyotish-${row.id}`}>Assigned Jyotish</label>
              <select id={`jyotish-${row.id}`} name="jyotish_id" defaultValue={row.jyotish_id ?? ""}>
                <option value="">Not assigned</option>
                {jyotish
                  .filter((person) => person.status === "approved" || person.id === row.jyotish_id)
                  .map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name} ({person.status})
                  </option>
                ))}
              </select>
            </div>
            {row.visit_mode === "virtual" || !row.visit_mode ? (
              <div className="field">
                <label htmlFor={`meeting-${row.id}`}>Meeting link</label>
                <input id={`meeting-${row.id}`} name="meeting_link" defaultValue={row.meeting_link ?? ""} placeholder="https://" />
              </div>
            ) : (
              <input type="hidden" name="meeting_link" value={row.meeting_link ?? ""} />
            )}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="field">
                <label htmlFor={`fee-${row.id}`}>Quoted fee (not charged)</label>
                <input id={`fee-${row.id}`} name="quoted_fee" type="number" step="0.01" defaultValue={row.quoted_fee ?? ""} />
              </div>
              <div className="field">
                <label htmlFor={`commission-${row.id}`}>Commission % (not collected)</label>
                <input id={`commission-${row.id}`} name="commission_percent" type="number" step="0.01" defaultValue={row.commission_percent ?? ""} />
              </div>
            </div>
            {row.commission_amount !== null ? (
              <p className="text-sm text-muted">Recorded commission amount: {row.commission_amount}. No payment is processed.</p>
            ) : null}
            <div className="field">
              <label htmlFor={`horoscope-${row.id}`}>Written horoscope</label>
              <textarea id={`horoscope-${row.id}`} name="horoscope_text" defaultValue={row.horoscope_text ?? ""} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="horoscope_shared" defaultChecked={row.horoscope_shared} />
              Share this written horoscope with the visitor
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn btn-ghost w-fit" type="button" onClick={() => fillKundli(row.id)} disabled={busy === row.id}>
                Insert calculated kundli
              </button>
              <button className="btn btn-primary w-fit" type="submit" disabled={busy === row.id}>
                Save
              </button>
              {saved === row.id ? <p className="text-sm text-indigo">Saved.</p> : null}
            </div>
          </form>
        </article>
      ))}
    </div>
  );
}
