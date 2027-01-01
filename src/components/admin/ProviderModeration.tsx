"use client";

import { useRouter } from "next/navigation";

export function ProviderModeration({
  offerings,
  images,
  pujas,
  orders,
  templates,
  reports = [],
}: {
  offerings: { id: string; title: string; kind: string; status: string; hold_note?: string; held_at?: string | null; decided_by?: string }[];
  images: { id: string; status: string; hold_note?: string; held_at?: string | null; decided_by?: string }[];
  pujas: { id: string; name: string; cost: string; status: string; hold_note?: string; held_at?: string | null; decided_by?: string }[];
  orders: { id: string; name: string; email: string | null; phone: string | null; note: string; status: string }[];
  templates: { id: string; slug: string; name_en: string; engine: string }[];
  reports?: { id: string; target_type: string; target_id: string; reason: string; note: string; excerpt: string; status: string }[];
}) {
  const router = useRouter();
  function update(kind: string, id: string, status: string) {
    void fetch("/api/admin/provider", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, id, status }),
    }).then(() => router.refresh());
  }
  return (
    <div className="grid gap-6">
      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">Listings</h2>
        {offerings.map((item) => (
          <div key={item.id} className="grid gap-1">
            <p className="flex flex-wrap gap-2">
              {item.title} · {item.kind} · {item.status}
              <button className="btn" type="button" onClick={() => update("offering", item.id, "approved")}>Approve</button>
              <button className="btn" type="button" onClick={() => update("offering", item.id, "rejected")}>Reject</button>
            </p>
            {item.held_at ? <p className="text-sm">Held by auto-review: {item.hold_note}</p> : null}
            {item.decided_by ? <p className="text-xs text-muted">Decided by {item.decided_by === "auto-review" ? "auto-review" : "owner"}</p> : null}
          </div>
        ))}
      </section>
      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">Pictures</h2>
        {images.map((item) => (
          <div key={item.id} className="grid gap-1">
            <p className="flex flex-wrap items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/provider/images/${item.id}`} alt="" className="h-16 w-16 object-cover" />
              {item.status}
              <button className="btn" type="button" onClick={() => update("image", item.id, "approved")}>Approve</button>
            </p>
            {item.held_at ? <p className="text-sm">Held by auto-review: {item.hold_note}</p> : null}
            {item.decided_by ? <p className="text-xs text-muted">Decided by {item.decided_by === "auto-review" ? "auto-review" : "owner"}</p> : null}
          </div>
        ))}
      </section>
      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">Temple pujas</h2>
        {pujas.map((item) => (
          <div key={item.id} className="grid gap-1">
            <p className="flex flex-wrap gap-2">
              {item.name} · {item.cost} · {item.status}
              <button className="btn" type="button" onClick={() => update("puja", item.id, "approved")}>Approve</button>
            </p>
            {item.held_at ? <p className="text-sm">Held by auto-review: {item.hold_note}</p> : null}
            {item.decided_by ? <p className="text-xs text-muted">Decided by {item.decided_by === "auto-review" ? "auto-review" : "owner"}</p> : null}
          </div>
        ))}
      </section>
      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">Content reports</h2>
        <p className="text-sm text-muted">Review within 24 hours. Reject removes the reported listing, offering, picture, or puja.</p>
        {reports.map((item) => (
          <div key={item.id} className="grid gap-1">
            <p className="flex flex-wrap gap-2">
              {item.target_type} · {item.reason} · {item.status}
              <button className="btn" type="button" onClick={() => update("report", item.id, "approved")}>Mark reviewed</button>
              <button className="btn" type="button" onClick={() => update("report", item.id, "rejected")}>Remove content</button>
            </p>
            {item.excerpt ? <p className="text-sm">{item.excerpt}</p> : null}
            {item.note ? <p className="text-sm text-muted">{item.note}</p> : null}
          </div>
        ))}
      </section>
      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">Orders</h2>
        {orders.map((item) => <p key={item.id}>{item.name} · {item.email || item.phone} · {item.note}</p>)}
      </section>
      <form
        className="card grid gap-3 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          void fetch("/api/admin/provider", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              kind: "template",
              slug: String(data.get("slug") ?? ""),
              name_en: String(data.get("name_en") ?? ""),
              name_ne: String(data.get("name_ne") ?? ""),
              name_hi: String(data.get("name_hi") ?? ""),
              fields_json: String(data.get("fields_json") ?? "[]"),
              layout_json: String(data.get("layout_json") ?? "{}"),
              engine: String(data.get("engine") ?? "custom"),
            }),
          }).then(() => router.refresh());
        }}
      >
        <h2 className="font-serif text-2xl text-indigo">Document templates</h2>
        {templates.map((item) => <p key={item.id}>{item.name_en} · {item.slug} · {item.engine}</p>)}
        <input name="slug" placeholder="slug" required />
        <input name="name_en" placeholder="English name" required />
        <input name="name_ne" placeholder="Nepali name" />
        <input name="name_hi" placeholder="Hindi name" />
        <input name="engine" defaultValue="custom" />
        <textarea name="fields_json" defaultValue='[{"key":"name","label_en":"Name","label_ne":"नाम","label_hi":"नाम","type":"text"}]' />
        <textarea name="layout_json" defaultValue='{"title_en":"Document","title_ne":"कागजात","title_hi":"दस्तावेज़","intro_en":"","intro_ne":"","intro_hi":""}' />
        <button className="btn btn-primary w-fit" type="submit">Save template</button>
      </form>
    </div>
  );
}
