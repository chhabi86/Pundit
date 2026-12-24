"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { placeById } from "@/lib/places";

export type PanditBookingRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  ritual: string;
  visit_mode: string;
  client_place_id: string;
  pandit_id: string | null;
  preferred_date: string;
  preferred_time: string;
  notes: string | null;
  status: string;
  meeting_link: string | null;
  quoted_fee: number | null;
  commission_percent: number | null;
  commission_amount: number | null;
  is_sample: boolean;
  pandit_name: string | null;
  pandit_address: string | null;
};

export function PanditBookingManager({
  rows,
  pandits,
}: {
  rows: PanditBookingRow[];
  pandits: { id: string; name: string; status: string }[];
}) {
  const router = useRouter();
  const [saved, setSaved] = useState("");

  async function save(form: HTMLFormElement, id: string) {
    const data = new FormData(form);
    await fetch("/api/admin/pandit-bookings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id,
        status: String(data.get("status")),
        pandit_id: String(data.get("pandit_id") ?? ""),
        meeting_link: String(data.get("meeting_link") ?? ""),
        quoted_fee: String(data.get("quoted_fee") ?? ""),
        commission_percent: String(data.get("commission_percent") ?? ""),
      }),
    });
    setSaved(id);
    router.refresh();
  }

  if (rows.length === 0) return <p className="card p-5">No pandit bookings yet.</p>;

  return (
    <div className="grid gap-4">
      {rows.map((row) => (
        <article key={row.id} className="card p-5">
          <h2 className="font-serif text-2xl text-indigo">{row.name}</h2>
          <p className="text-sm text-muted">
            {row.ritual} · {row.visit_mode === "virtual" ? "Online" : row.visit_mode === "in_person" ? "In person" : row.visit_mode} · {row.preferred_date} {row.preferred_time} · {row.status}
            {row.is_sample ? " · sample" : ""}
          </p>
          <p className="mt-2 text-sm leading-6">
            {row.email || "No email"} · {row.phone || "No phone"}
            <br />
            Client city: {row.client_place_id ? `${placeById(row.client_place_id).city}, ${placeById(row.client_place_id).country}` : "not set"}
            <br />
            Matched pandit: {row.pandit_name || "not assigned"}
            {row.visit_mode === "in_person" && row.pandit_address ? (
              <>
                <br />
                Ceremony address: {row.pandit_address}
              </>
            ) : null}
          </p>
          {row.notes ? <p className="mt-2 leading-7">{row.notes}</p> : null}
          <form className="mt-4 grid gap-3" onSubmit={(event) => { event.preventDefault(); void save(event.currentTarget, row.id); }}>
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
              <label htmlFor={`pandit-${row.id}`}>Assigned pandit</label>
              <select id={`pandit-${row.id}`} name="pandit_id" defaultValue={row.pandit_id ?? ""}>
                <option value="">Not assigned</option>
                {pandits
                  .filter((person) => person.status === "approved" || person.id === row.pandit_id)
                  .map((person) => (
                  <option key={person.id} value={person.id}>{person.name} ({person.status})</option>
                ))}
              </select>
            </div>
            {row.visit_mode === "virtual" ? (
              <div className="field">
                <label htmlFor={`meeting-${row.id}`}>Meeting link</label>
                <input id={`meeting-${row.id}`} name="meeting_link" defaultValue={row.meeting_link ?? ""} />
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
            {row.commission_amount !== null ? <p className="text-sm text-muted">Recorded commission amount: {row.commission_amount}. No payment is processed.</p> : null}
            <button className="btn btn-primary w-fit" type="submit">Save</button>
            {saved === row.id ? <p className="text-sm text-indigo">Saved.</p> : null}
          </form>
        </article>
      ))}
    </div>
  );
}
