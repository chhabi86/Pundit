"use client";

import { useRouter } from "next/navigation";
import type { Temple } from "@/lib/temples";
import { PLACES, resolvePlaceId } from "@/lib/places";

function Fields({ temple }: { temple?: Temple }) {
  return (
    <>
      <div className="field"><label>Name</label><input name="name" required defaultValue={temple?.name ?? ""} /></div>
      <div className="field"><label>Address</label><input name="address" required defaultValue={temple?.address ?? ""} /></div>
      <div className="field">
        <label>City</label>
        <select name="place_id" defaultValue={resolvePlaceId(temple?.place_id ?? "etna-oh")}>
          {PLACES.map((place) => <option key={place.id} value={place.id}>{place.city}, {place.country}</option>)}
        </select>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="field"><label>Latitude</label><input name="latitude" type="number" step="0.0001" defaultValue={temple?.latitude ?? ""} /></div>
        <div className="field"><label>Longitude</label><input name="longitude" type="number" step="0.0001" defaultValue={temple?.longitude ?? ""} /></div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="field"><label>Phone</label><input name="phone" defaultValue={temple?.phone ?? ""} /></div>
        <div className="field"><label>Website</label><input name="website" defaultValue={temple?.website ?? ""} /></div>
      </div>
      <div className="field"><label>Notes</label><textarea name="notes" defaultValue={temple?.notes ?? ""} /></div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="field"><label>Source</label><input name="source" defaultValue={temple?.source ?? "manual"} /></div>
        <div className="field"><label>External id</label><input name="external_id" defaultValue={temple?.external_id ?? ""} /></div>
        <div className="field">
          <label>Status</label>
          <select name="status" defaultValue={temple?.status ?? "published"}>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={temple?.featured ?? false} /> Featured</label>
    </>
  );
}

function payloadFrom(form: HTMLFormElement) {
  const data = new FormData(form);
  return {
    name: String(data.get("name") ?? ""),
    address: String(data.get("address") ?? ""),
    place_id: String(data.get("place_id") ?? ""),
    latitude: String(data.get("latitude") ?? ""),
    longitude: String(data.get("longitude") ?? ""),
    phone: String(data.get("phone") ?? ""),
    website: String(data.get("website") ?? ""),
    notes: String(data.get("notes") ?? ""),
    source: String(data.get("source") ?? "manual"),
    external_id: String(data.get("external_id") ?? ""),
    status: String(data.get("status") ?? "published"),
    featured: data.get("featured") === "on",
  };
}

export function TempleManager({ rows }: { rows: Temple[] }) {
  const router = useRouter();
  async function send(method: string, body: unknown) {
    await fetch("/api/admin/temples", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    router.refresh();
  }
  return (
    <div className="grid gap-6">
      <form className="card grid gap-3 p-5" onSubmit={(event) => { event.preventDefault(); void send("POST", payloadFrom(event.currentTarget)); }}>
        <h2 className="font-serif text-2xl text-indigo">Add a temple</h2>
        <p className="text-sm text-muted">Real temple records can be added here later. Source and external id are reserved for an imported dataset.</p>
        <Fields />
        <button className="btn btn-primary w-fit" type="submit">Add temple</button>
      </form>
      {rows.map((temple) => (
        <form key={temple.id} className="card grid gap-3 p-5" onSubmit={(event) => { event.preventDefault(); void send("PATCH", { id: temple.id, ...payloadFrom(event.currentTarget) }); }}>
          <h2 className="font-serif text-2xl text-indigo">{temple.name}</h2>
          <p className="text-sm text-muted">{temple.status}{temple.is_sample ? " · sample" : ""}{temple.featured ? " · featured" : ""}</p>
          <Fields temple={temple} />
          <button className="btn btn-primary w-fit" type="submit">Save temple</button>
        </form>
      ))}
    </div>
  );
}
