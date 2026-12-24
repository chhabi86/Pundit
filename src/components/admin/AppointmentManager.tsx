"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
};

export function AppointmentManager({ rows }: { rows: AppointmentRow[] }) {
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
      }),
    });
    setBusy("");
    setSaved(id);
    router.refresh();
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
                {row.consultation_type} · {row.preferred_date} {row.preferred_time} · {row.status}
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
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor={`horoscope-${row.id}`}>Written horoscope</label>
              <textarea id={`horoscope-${row.id}`} name="horoscope_text" defaultValue={row.horoscope_text ?? ""} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="horoscope_shared" defaultChecked={row.horoscope_shared} />
              Share this written horoscope with the visitor
            </label>
            <div className="flex items-center gap-3">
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
