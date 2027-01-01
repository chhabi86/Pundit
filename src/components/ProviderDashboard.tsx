"use client";

import Link from "next/link";
import { useState } from "react";
import { ownerCopy } from "@/lib/owner-copy";
import type { Lang } from "@/lib/site";

type RitualItem = { item_kind: string; item_key: string; label: string };
type RitualPrice = { item_kind: string; item_key: string; price: string; currency: string; note: string; samagri_price: string; samagri_currency: string };
type Offering = { id: string; title: string; kind: string; price_amount: string; currency: string; delivery_time: string; status: string };
type Puja = { id: string; name: string; cost: string; currency: string; duration: string; notes: string; status: string };
type Order = { id: string; name: string; email: string | null; phone: string | null; quantity: string; needed_on: string; note: string; status: string };
type Template = { slug: string; name_en: string; name_ne: string; name_hi: string };

export function ProviderDashboard({
  lang,
  listing,
  ritualItems,
  ritualPrices,
  offerings,
  pujas,
  orders,
  templates,
}: {
  lang: Lang;
  listing: { id: string; kind: string; roles?: string; full_name: string; bio: string; languages: string; fee_range: string | null; timings: string | null; brings_samagri: boolean; samagri_price: string; samagri_currency: string; samagri_note: string; offers_online: boolean };
  ritualItems: RitualItem[];
  ritualPrices: RitualPrice[];
  offerings: Offering[];
  pujas: Puja[];
  orders: Order[];
  templates: Template[];
}) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [doc, setDoc] = useState<string[]>([]);
  const copy = ownerCopy(lang);
  const publicHref = listing.kind === "temple" ? `/temples/${listing.id}` : listing.roles?.split(",").includes("pandit") ? `/pandits/${listing.id}` : `/jyotish/${listing.id}`;

  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-4xl text-indigo">{listing.full_name}</h1>
      <p><Link className="btn btn-primary" href={publicHref}>{copy.viewPublic}</Link></p>
      <form
        className="card grid gap-3 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          void fetch("/api/provider/profile", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              bio: String(data.get("bio") ?? ""),
              languages: String(data.get("languages") ?? ""),
              fee_range: String(data.get("fee_range") ?? ""),
              timings: String(data.get("timings") ?? ""),
              offers_online: data.get("offers_online") === "on",
              brings_samagri: data.get("brings_samagri") === "on",
              samagri_price: String(data.get("samagri_price") ?? ""),
              samagri_currency: String(data.get("samagri_currency") ?? "USD"),
            }),
          }).then((response) => setMessage(response.ok ? (hi ? "सुरक्षित भयो।" : ne ? "सुरक्षित भयो।" : "Saved.") : "Could not save."));
        }}
      >
        <h2 className="font-serif text-2xl text-indigo">{hi ? "प्रोफ़ाइल" : ne ? "प्रोफाइल" : "Profile"}</h2>
        <textarea name="bio" defaultValue={listing.bio} />
        <input name="languages" defaultValue={listing.languages} />
        <input name="fee_range" defaultValue={listing.fee_range ?? ""} placeholder={hi ? "शुल्क" : ne ? "शुल्क" : "Fee"} />
        <input name="timings" defaultValue={listing.timings ?? ""} placeholder={hi ? "समय" : ne ? "समय" : "Timings"} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="offers_online" defaultChecked={listing.offers_online} />
          {hi ? "वर्चुअल / ऑनलाइन सेवा उपलब्ध" : ne ? "भर्चुअल / अनलाइन सेवा उपलब्ध" : "Virtual / online services available"}
        </label>
        {listing.kind !== "temple" ? (
          <>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="brings_samagri" defaultChecked={listing.brings_samagri} />
              {hi ? "पूजा सामग्री ल्याउन सक्छु" : ne ? "पूजा सामग्री ल्याउन सक्छु" : "I can bring puja samagri"}
            </label>
            <input name="samagri_price" defaultValue={listing.samagri_price} placeholder={hi ? "सामग्रीको थप मूल्य" : ne ? "सामग्रीको थप मूल्य" : "Optional samagri price"} />
            <input name="samagri_currency" defaultValue={listing.samagri_currency || "USD"} />
          </>
        ) : null}
        <button className="btn btn-primary w-fit" type="submit">{hi ? "सुरक्षित करें" : ne ? "सुरक्षित गर्नुहोस्" : "Save profile"}</button>
      </form>

      {ritualItems.length ? (
        <form
          className="card grid gap-3 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const prices = ritualItems.map((item) => ({
              item_kind: item.item_kind,
              item_key: item.item_key,
              price: String(data.get(`price-${item.item_kind}-${item.item_key}`) ?? ""),
              currency: String(data.get(`currency-${item.item_kind}-${item.item_key}`) ?? "USD"),
              note: String(data.get(`note-${item.item_kind}-${item.item_key}`) ?? ""),
              samagri_price: String(data.get(`samagri-${item.item_kind}-${item.item_key}`) ?? ""),
              samagri_currency: String(data.get(`samagri-currency-${item.item_kind}-${item.item_key}`) ?? "USD"),
            }));
            void fetch("/api/provider/ritual-prices", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                prices,
                package_price: String(data.get("package_price") ?? ""),
                package_currency: String(data.get("package_currency") ?? "USD"),
                package_note: String(data.get("package_note") ?? ""),
              }),
            }).then((response) => setMessage(response.ok ? (hi ? "सुरक्षित भयो।" : ne ? "सुरक्षित भयो।" : "Saved.") : "Could not save."));
          }}
        >
          <h2 className="font-serif text-2xl text-indigo">{hi ? "कर्म मूल्य" : ne ? "कर्म मूल्य" : "Ritual prices"}</h2>
          <p className="text-sm text-muted">{hi ? "खाली मूल्य सार्वजनिक पृष्ठ पर इच्छानुसार दिखेगा।" : ne ? "खाली मूल्य सार्वजनिक पृष्ठमा इच्छानुसार देखिन्छ।" : "A blank price shows as As you wish on the public profile."}</p>
          {ritualItems.map((item) => {
            const saved = ritualPrices.find((row) => row.item_kind === item.item_kind && row.item_key === item.item_key);
            return (
              <fieldset key={`${item.item_kind}-${item.item_key}`} className="grid gap-2 rounded-xl border border-line p-3">
                <legend className="font-semibold">{item.label}</legend>
                <input name={`price-${item.item_kind}-${item.item_key}`} defaultValue={saved?.price ?? ""} placeholder={hi ? "दक्षिणा" : ne ? "दक्षिणा" : "Dakshina"} />
                <input name={`currency-${item.item_kind}-${item.item_key}`} defaultValue={saved?.currency || "USD"} />
                <input name={`note-${item.item_kind}-${item.item_key}`} defaultValue={saved?.note ?? ""} placeholder={hi ? "टिप्पणी" : ne ? "टिप्पणी" : "Note"} />
                {listing.brings_samagri ? (
                  <>
                    <input name={`samagri-${item.item_kind}-${item.item_key}`} defaultValue={saved?.samagri_price ?? ""} placeholder={hi ? "सामग्री मूल्य" : ne ? "सामग्री मूल्य" : "Samagri price"} />
                    <input name={`samagri-currency-${item.item_kind}-${item.item_key}`} defaultValue={saved?.samagri_currency || "USD"} />
                  </>
                ) : null}
              </fieldset>
            );
          })}
          {listing.brings_samagri ? (
            <>
              <input name="package_price" defaultValue={listing.samagri_price} placeholder={hi ? "सामग्री पैकेज मूल्य" : ne ? "सामग्री प्याकेज मूल्य" : "Samagri package price"} />
              <input name="package_currency" defaultValue={listing.samagri_currency || "USD"} />
              <input name="package_note" defaultValue={listing.samagri_note} placeholder={hi ? "पैकेज टिप्पणी" : ne ? "प्याकेज टिप्पणी" : "Package note"} />
            </>
          ) : null}
          <button className="btn btn-primary w-fit" type="submit">{hi ? "मूल्य सुरक्षित करें" : ne ? "मूल्य सुरक्षित गर्नुहोस्" : "Save ritual prices"}</button>
        </form>
      ) : null}

      <form
        className="card grid gap-3 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          void fetch("/api/provider/offerings", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              title: String(data.get("title") ?? ""),
              description: String(data.get("description") ?? ""),
              kind: String(data.get("kind") ?? "product"),
              price_amount: String(data.get("price_amount") ?? ""),
              currency: String(data.get("currency") ?? "USD"),
              delivery_time: String(data.get("delivery_time") ?? ""),
            }),
          }).then(async (response) => {
            const payload = (await response.json().catch(() => ({}))) as { id?: string };
            const image = data.get("image");
            if (response.ok && payload.id && image instanceof File && image.size > 0) {
              const upload = new FormData();
              upload.set("image", image);
              upload.set("offering_id", payload.id);
              await fetch("/api/provider/images", { method: "POST", body: upload });
            }
            setMessage(response.ok ? copy.liveSoon : "Could not save listing.");
            if (response.ok) window.location.reload();
          });
        }}
      >
        <h2 className="font-serif text-2xl text-indigo">{hi ? "नई सूची" : ne ? "नयाँ सूची" : "New listing"}</h2>
        <input name="title" required placeholder={hi ? "शीर्षक" : ne ? "शीर्षक" : "Title"} />
        <textarea name="description" placeholder={hi ? "विवरण" : ne ? "विवरण" : "Description"} />
        <select name="kind" defaultValue="product">
          <option value="product">{hi ? "वस्तु" : ne ? "वस्तु" : "Product"}</option>
          <option value="digital">PDF</option>
          <option value="service">{hi ? "सेवा" : ne ? "सेवा" : "Service"}</option>
        </select>
        <input name="price_amount" required placeholder={hi ? "मूल्य" : ne ? "मूल्य" : "Price"} />
        <input name="currency" defaultValue="USD" />
        <input name="delivery_time" required placeholder={hi ? "डिलीवरी समय" : ne ? "डेलिभरी समय" : "Delivery time"} />
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
        <button className="btn btn-primary w-fit" type="submit">{copy.save}</button>
      </form>

      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">{hi ? "मेरी सूचियाँ" : ne ? "मेरा सूची" : "My listings"}</h2>
        {offerings.map((item) => (
          <p key={item.id}>{item.title} · {item.kind} · {item.price_amount} {item.currency} · {item.delivery_time} · {item.status}</p>
        ))}
      </section>

      {listing.kind === "temple" ? (
        <form
          className="card grid gap-3 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void fetch("/api/provider/pujas", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                name: String(data.get("name") ?? ""),
                cost: String(data.get("cost") ?? ""),
                currency: String(data.get("currency") ?? "USD"),
                duration: String(data.get("duration") ?? ""),
                notes: String(data.get("notes") ?? ""),
              }),
            }).then(() => window.location.reload());
          }}
        >
          <h2 className="font-serif text-2xl text-indigo">{hi ? "पूजा सूची" : ne ? "पूजा सूची" : "Temple pujas"}</h2>
          <input name="name" required placeholder={hi ? "पूजा" : ne ? "पूजा" : "Puja"} />
          <input name="cost" required placeholder={hi ? "मूल्य" : ne ? "मूल्य" : "Cost"} />
          <input name="currency" defaultValue="USD" />
          <input name="duration" placeholder={hi ? "अवधि" : ne ? "अवधि" : "Duration"} />
          <textarea name="notes" placeholder={hi ? "टिप्पणी" : ne ? "टिप्पणी" : "Notes"} />
          <button className="btn btn-primary w-fit" type="submit">{hi ? "पूजा जोड़ें" : ne ? "पूजा थप्नुहोस्" : "Add puja"}</button>
          {pujas.map((puja) => <p key={puja.id}>{puja.name} · {puja.cost} {puja.currency} · {puja.status}</p>)}
        </form>
      ) : null}

      <section className="card grid gap-2 p-5">
        <h2 className="font-serif text-2xl text-indigo">{hi ? "अनुरोध" : ne ? "अनुरोध" : "Requests"}</h2>
        {orders.length === 0 ? <p>{hi ? "अभी कोई अनुरोध नहीं।" : ne ? "अहिले कुनै अनुरोध छैन।" : "No requests yet."}</p> : null}
        {orders.map((order) => (
          <p key={order.id}>{order.name} · {order.email || order.phone} · {order.quantity || order.needed_on} · {order.note}</p>
        ))}
      </section>

      <form
        className="card grid gap-3 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const values: Record<string, string> = {};
          for (const [key, value] of data.entries()) {
            if (key !== "slug") values[key] = String(value);
          }
          void fetch("/api/provider/document", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ slug: String(data.get("slug") ?? ""), lang, values }),
          }).then(async (response) => {
            const payload = (await response.json().catch(() => ({}))) as { lines?: string[] };
            setDoc(payload.lines ?? []);
          });
        }}
      >
        <h2 className="font-serif text-2xl text-indigo">{hi ? "दस्तावेज़" : ne ? "कागजात" : "Documents"}</h2>
        <select name="slug" defaultValue={templates[0]?.slug}>
          {templates.map((template) => (
            <option key={template.slug} value={template.slug}>{lang === "hi" ? template.name_hi : lang === "ne" ? template.name_ne : template.name_en}</option>
          ))}
        </select>
        <input name="name" placeholder={hi ? "नाम" : ne ? "नाम" : "Name"} />
        <input name="groom" placeholder={hi ? "वर" : ne ? "वर" : "Groom"} />
        <input name="bride" placeholder={hi ? "वधू" : ne ? "वधु" : "Bride"} />
        <input name="ceremony" placeholder={hi ? "कार्य" : ne ? "कार्य" : "Ceremony"} />
        <input name="date" type="date" />
        <input name="time" type="time" />
        <input name="placeId" defaultValue="np-bagmati" />
        <button className="btn btn-primary w-fit" type="submit">{hi ? "बनाएँ" : ne ? "बनाउनुहोस्" : "Make document"}</button>
        {doc.length ? (
          <article className="print-doc grid gap-2">
            {doc.map((line) => <p key={line}>{line}</p>)}
            <button className="btn w-fit" type="button" onClick={() => window.print()}>{hi ? "छापें / PDF" : ne ? "छाप्नुहोस् / PDF" : "Print / Save PDF"}</button>
          </article>
        ) : null}
      </form>
      {message ? <p role="status">{message}</p> : null}
      <button className="btn w-fit" type="button" onClick={() => setConfirmDelete(true)}>
        {hi ? "खाता हटाएँ" : ne ? "खाता मेटाउनुहोस्" : "Delete my account"}
      </button>
      {confirmDelete ? (
        <div className="inline-confirm">
          <p>{hi ? "प्रदाता लॉगिन हटाएँ और सूची अप्रकाशित करें?" : ne ? "प्रदायक प्रवेश हटाएर सूची अप्रकाशित गर्ने?" : "Delete provider login and unpublish this listing?"}</p>
          <div className="inline-confirm-actions">
            <button className="btn btn-primary" type="button" onClick={() => {
              void fetch("/api/provider/delete", { method: "POST" }).then((response) => {
                if (response.ok) window.location.href = "/provider";
                else setMessage(hi ? "खाता हटाया नहीं जा सका।" : ne ? "खाता मेटाउन सकिएन।" : "The account could not be deleted.");
              });
            }}>
              {hi ? "खाता हटाएँ" : ne ? "खाता मेटाउनुहोस्" : "Delete my account"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setConfirmDelete(false)}>
              {hi ? "रद्द करें" : ne ? "रद्द गर्नुहोस्" : "Cancel"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
