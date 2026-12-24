"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PanditProfile } from "@/lib/pandits";
import { PLACES, resolvePlaceId } from "@/lib/places";

function Fields({ profile }: { profile?: PanditProfile }) {
  return (
    <>
      <div className="field"><label>Name</label><input name="name" required defaultValue={profile?.name ?? ""} /></div>
      <div className="field"><label>Photo URL</label><input name="photo_url" defaultValue={profile?.photo_url ?? ""} /></div>
      <div className="field"><label>Bio, English</label><textarea name="bio_en" required defaultValue={profile?.bio_en ?? ""} /></div>
      <div className="field"><label>Bio, Nepali</label><textarea name="bio_ne" defaultValue={profile?.bio_ne ?? ""} /></div>
      <div className="field"><label>Rituals</label><input name="rituals" required defaultValue={profile?.rituals ?? "puja, satyanarayan"} /></div>
      <div className="field"><label>Languages</label><input name="languages" required defaultValue={profile?.languages ?? ""} /></div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="field"><label>Experience years</label><input name="experience_years" type="number" defaultValue={profile?.experience_years ?? 1} /></div>
        <div className="field">
          <label>City</label>
          <select name="place_id" defaultValue={resolvePlaceId(profile?.place_id ?? "etna-oh")}>
            {PLACES.map((place) => <option key={place.id} value={place.id}>{place.city}, {place.country}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Status</label>
          <select name="status" defaultValue={profile?.status ?? "approved"}>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div className="field"><label>Physical address</label><input name="address" defaultValue={profile?.address ?? ""} /></div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="offers_in_person" defaultChecked={profile?.offers_in_person ?? true} /> In person</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="offers_virtual" defaultChecked={profile?.offers_virtual ?? true} /> Virtual</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={profile?.featured ?? false} /> Featured</label>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="field"><label>Work days</label><input name="work_days" defaultValue={profile?.work_days ?? "0,1,2,3,4,5,6"} /></div>
        <div className="field"><label>Start</label><input name="work_start" type="time" defaultValue={profile?.work_start ?? "08:00"} /></div>
        <div className="field"><label>End</label><input name="work_end" type="time" defaultValue={profile?.work_end ?? "18:00"} /></div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="field"><label>Fee note</label><input name="fee_note" defaultValue={profile?.fee_note ?? ""} /></div>
        <div className="field"><label>Fee amount</label><input name="fee_amount" type="number" step="0.01" defaultValue={profile?.fee_amount ?? ""} /></div>
        <div className="field"><label>Commission %</label><input name="commission_percent" type="number" step="0.01" defaultValue={profile?.commission_percent ?? ""} /></div>
      </div>
    </>
  );
}

function payloadFrom(form: HTMLFormElement) {
  const data = new FormData(form);
  return {
    name: String(data.get("name") ?? ""),
    photo_url: String(data.get("photo_url") ?? ""),
    bio_en: String(data.get("bio_en") ?? ""),
    bio_ne: String(data.get("bio_ne") ?? ""),
    rituals: String(data.get("rituals") ?? ""),
    languages: String(data.get("languages") ?? ""),
    experience_years: String(data.get("experience_years") ?? "0"),
    place_id: String(data.get("place_id") ?? ""),
    status: String(data.get("status") ?? "approved"),
    address: String(data.get("address") ?? ""),
    offers_in_person: data.get("offers_in_person") === "on",
    offers_virtual: data.get("offers_virtual") === "on",
    featured: data.get("featured") === "on",
    work_days: String(data.get("work_days") ?? ""),
    work_start: String(data.get("work_start") ?? ""),
    work_end: String(data.get("work_end") ?? ""),
    fee_note: String(data.get("fee_note") ?? ""),
    fee_amount: String(data.get("fee_amount") ?? ""),
    commission_percent: String(data.get("commission_percent") ?? ""),
  };
}

export function PanditManager({ rows }: { rows: PanditProfile[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function send(url: string, method: string, body: unknown) {
    await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <form className="card grid gap-3 p-5" onSubmit={(event) => { event.preventDefault(); setBusy("new"); void send("/api/admin/pandits", "POST", payloadFrom(event.currentTarget)).then(() => setBusy("")); }}>
        <h2 className="font-serif text-2xl text-indigo">Add a pandit</h2>
        <Fields />
        <button className="btn btn-primary w-fit" type="submit" disabled={busy === "new"}>Add profile</button>
      </form>
      {rows.map((row) => (
        <article key={row.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-indigo">{row.name}</h2>
              <p className="text-sm text-muted">{row.city} · {row.status}{row.featured ? " · featured" : ""}{row.is_sample ? " · sample" : ""}</p>
            </div>
            <div className="flex gap-2">
              {row.status !== "approved" ? <button type="button" className="btn btn-primary" onClick={() => void send("/api/admin/pandits", "PATCH", { id: row.id, status: "approved" })}>Approve</button> : null}
              {row.status !== "inactive" ? <button type="button" className="btn btn-ghost" onClick={() => void send("/api/admin/pandits", "PATCH", { id: row.id, status: "inactive" })}>Deactivate</button> : null}
            </div>
          </div>
          <form className="mt-4 grid gap-3" onSubmit={(event) => { event.preventDefault(); void send("/api/admin/pandits", "PATCH", { id: row.id, ...payloadFrom(event.currentTarget) }); }}>
            <Fields profile={row} />
            <button className="btn btn-primary w-fit" type="submit">Save profile</button>
          </form>
        </article>
      ))}
    </div>
  );
}
