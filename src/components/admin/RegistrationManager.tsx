"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DirectoryListing } from "@/lib/directory-listings";

export function RegistrationManager({ rows }: { rows: DirectoryListing[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function save(row: DirectoryListing, patch: Record<string, unknown>) {
    const response = await fetch("/api/admin/registrations", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: row.id, full_name: row.full_name, bio: row.bio, phone: row.phone, email: row.email, city: row.city, address: row.address, rituals: row.rituals, services: row.services, show_phone: row.show_phone, show_email: row.show_email, show_whatsapp: row.show_whatsapp, ...patch }),
    });
    setMessage(response.ok ? "Saved." : "Could not save.");
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {message ? <p>{message}</p> : null}
      {rows.length === 0 ? <p>No registrations yet.</p> : null}
      {rows.map((row) => (
        <article key={row.id} className="card grid gap-3 p-5">
          <p className="text-sm text-muted">{row.kind} · {row.roles || "temple"} · {row.status}</p>
          {row.held_at ? <p className="text-sm">Held by auto-review: {row.hold_note}</p> : null}
          {row.decided_by ? <p className="text-xs text-muted">Decided by {row.decided_by === "auto-review" ? "auto-review" : "owner"}</p> : null}
          <h2 className="font-serif text-2xl text-indigo">{row.full_name}</h2>
          <p>{row.city}, {row.region}, {row.country}</p>
          <p className="text-sm">{row.email} · {row.phone}</p>
          <p className="leading-7">{row.bio}</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" type="button" onClick={() => void save(row, { status: "approved" })}>Approve</button>
            <button className="btn btn-ghost" type="button" onClick={() => void save(row, { status: "rejected" })}>Reject</button>
            <button className="btn btn-ghost" type="button" onClick={() => void save(row, { action: "delete" })}>Delete</button>
          </div>
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              void save(row, {
                full_name: data.get("full_name"),
                bio: data.get("bio"),
                phone: data.get("phone"),
                email: data.get("email"),
                city: data.get("city"),
                address: data.get("address"),
                rituals: data.get("rituals"),
                services: data.get("services"),
                show_phone: data.get("show_phone") === "on",
                show_email: data.get("show_email") === "on",
                show_whatsapp: data.get("show_whatsapp") === "on",
              });
            }}
          >
            <input name="full_name" defaultValue={row.full_name} />
            <textarea name="bio" defaultValue={row.bio} />
            <input name="phone" defaultValue={row.phone ?? ""} />
            <input name="email" defaultValue={row.email ?? ""} />
            <input name="city" defaultValue={row.city} />
            <input name="address" defaultValue={row.address} />
            <input name="rituals" defaultValue={row.rituals} />
            <input name="services" defaultValue={row.services} />
            <label><input type="checkbox" name="show_phone" defaultChecked={row.show_phone} /> Show phone</label>
            <label><input type="checkbox" name="show_email" defaultChecked={row.show_email} /> Show email</label>
            <label><input type="checkbox" name="show_whatsapp" defaultChecked={row.show_whatsapp} /> Show WhatsApp</label>
            <button className="btn btn-ghost w-fit" type="submit">Save edits</button>
          </form>
        </article>
      ))}
    </div>
  );
}
