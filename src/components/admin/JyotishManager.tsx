"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { JyotishProfile } from "@/lib/directory";
import { PLACES, resolvePlaceId } from "@/lib/places";

function ProfileFields({ profile }: { profile?: JyotishProfile }) {
  return (
    <>
      <div className="field">
        <label>Name</label>
        <input name="name" required defaultValue={profile?.name ?? ""} />
      </div>
      <div className="field">
        <label>Photo URL (optional)</label>
        <input name="photo_url" defaultValue={profile?.photo_url ?? ""} />
      </div>
      <div className="field">
        <label>Bio, English</label>
        <textarea name="bio_en" required defaultValue={profile?.bio_en ?? ""} />
      </div>
      <div className="field">
        <label>Bio, Nepali</label>
        <textarea name="bio_ne" defaultValue={profile?.bio_ne ?? ""} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="field">
          <label>Specialties</label>
          <input name="specialties" required defaultValue={profile?.specialties ?? ""} />
        </div>
        <div className="field">
          <label>Languages</label>
          <input name="languages" required defaultValue={profile?.languages ?? ""} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="field">
          <label>Experience years</label>
          <input name="experience_years" type="number" defaultValue={profile?.experience_years ?? 1} />
        </div>
        <div className="field">
          <label>City</label>
          <select name="place_id" defaultValue={resolvePlaceId(profile?.place_id ?? "etna-oh")}>
            {PLACES.map((place) => (
              <option key={place.id} value={place.id}>
                {place.city}, {place.country}
              </option>
            ))}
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
      <div className="field">
        <label>Physical address</label>
        <input name="address" defaultValue={profile?.address ?? ""} />
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="offers_in_person" defaultChecked={profile?.offers_in_person ?? true} />
          In person
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="offers_virtual" defaultChecked={profile?.offers_virtual ?? true} />
          Virtual
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={profile?.featured ?? false} />
          Featured
        </label>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="field">
          <label>Work days (0=Sun)</label>
          <input name="work_days" defaultValue={profile?.work_days ?? "0,1,2,3,4,5"} />
        </div>
        <div className="field">
          <label>Start</label>
          <input name="work_start" type="time" defaultValue={profile?.work_start ?? "10:00"} />
        </div>
        <div className="field">
          <label>End</label>
          <input name="work_end" type="time" defaultValue={profile?.work_end ?? "17:00"} />
        </div>
      </div>
      <div className="field">
        <label>Fee note</label>
        <input name="fee_note" defaultValue={profile?.fee_note ?? ""} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="field">
          <label>Fee amount (not charged)</label>
          <input name="fee_amount" type="number" step="0.01" defaultValue={profile?.fee_amount ?? ""} />
        </div>
        <div className="field">
          <label>Commission % (not collected)</label>
          <input name="commission_percent" type="number" step="0.01" defaultValue={profile?.commission_percent ?? ""} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="field">
          <label>Email</label>
          <input name="email" defaultValue={profile?.email ?? ""} />
        </div>
        <div className="field">
          <label>Phone</label>
          <input name="phone" defaultValue={profile?.phone ?? ""} />
        </div>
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
    specialties: String(data.get("specialties") ?? ""),
    languages: String(data.get("languages") ?? ""),
    experience_years: String(data.get("experience_years") ?? "0"),
    place_id: String(data.get("place_id") ?? ""),
    status: String(data.get("status") ?? "approved"),
    address: String(data.get("address") ?? ""),
    offers_in_person: data.get("offers_in_person") === "on",
    offers_virtual: data.get("offers_virtual") === "on",
    work_days: String(data.get("work_days") ?? ""),
    work_start: String(data.get("work_start") ?? ""),
    work_end: String(data.get("work_end") ?? ""),
    fee_note: String(data.get("fee_note") ?? ""),
    fee_amount: String(data.get("fee_amount") ?? ""),
    commission_percent: String(data.get("commission_percent") ?? ""),
    featured: data.get("featured") === "on",
    email: String(data.get("email") ?? ""),
    phone: String(data.get("phone") ?? ""),
  };
}

export function JyotishManager({ rows }: { rows: JyotishProfile[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function create(form: HTMLFormElement) {
    setBusy("new");
    const response = await fetch("/api/admin/jyotish", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payloadFrom(form)),
    });
    setBusy("");
    setMessage(response.ok ? "Profile added." : "Could not add the profile.");
    if (response.ok) {
      form.reset();
      router.refresh();
    }
  }

  async function save(form: HTMLFormElement, id: string) {
    setBusy(id);
    await fetch("/api/admin/jyotish", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, ...payloadFrom(form) }),
    });
    setBusy("");
    router.refresh();
  }

  async function setStatus(id: string, status: string) {
    setBusy(id);
    await fetch("/api/admin/jyotish", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setBusy("");
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <form
        className="card grid gap-3 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void create(event.currentTarget);
        }}
      >
        <h2 className="font-serif text-2xl text-indigo">Add a Jyotish</h2>
        <ProfileFields />
        <button className="btn btn-primary w-fit" type="submit" disabled={busy === "new"}>
          Add profile
        </button>
        {message ? <p className="text-sm">{message}</p> : null}
      </form>
      {rows.map((row) => (
        <article key={row.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-indigo">{row.name}</h2>
              <p className="text-sm text-muted">
                {row.city}, {row.country} · {row.status}
                {row.is_sample ? " · sample" : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {row.status !== "approved" ? (
                <button type="button" className="btn btn-primary" onClick={() => setStatus(row.id, "approved")} disabled={busy === row.id}>
                  Approve
                </button>
              ) : null}
              {row.status !== "inactive" ? (
                <button type="button" className="btn btn-ghost" onClick={() => setStatus(row.id, "inactive")} disabled={busy === row.id}>
                  Deactivate
                </button>
              ) : null}
            </div>
          </div>
          <form
            className="mt-4 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void save(event.currentTarget, row.id);
            }}
          >
            <ProfileFields profile={row} />
            <button className="btn btn-primary w-fit" type="submit" disabled={busy === row.id}>
              Save profile
            </button>
          </form>
        </article>
      ))}
    </div>
  );
}
