"use client";

import { useRouter } from "next/navigation";

export function PremiumEditor({
  offers,
}: {
  offers: { id: string; name_en: string; description_en: string; price_note: string; status: string }[];
}) {
  const router = useRouter();
  return (
    <div className="grid gap-4">
      {offers.map((offer) => (
        <form
          key={offer.id}
          className="card grid gap-3 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void fetch("/api/admin/premium", {
              method: "PATCH",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                id: offer.id,
                price_note: String(data.get("price_note") ?? ""),
                description_en: String(data.get("description_en") ?? ""),
              }),
            }).then(() => router.refresh());
          }}
        >
          <h2 className="font-serif text-2xl text-indigo">{offer.name_en}</h2>
          <p className="text-sm text-muted">{offer.status}</p>
          <div className="field">
            <label>Description</label>
            <textarea name="description_en" defaultValue={offer.description_en} />
          </div>
          <div className="field">
            <label>Price note</label>
            <input name="price_note" defaultValue={offer.price_note} />
          </div>
          <button className="btn btn-primary w-fit" type="submit">Save placeholder</button>
        </form>
      ))}
    </div>
  );
}
