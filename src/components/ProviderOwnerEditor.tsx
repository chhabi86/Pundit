"use client";

import { useState } from "react";
import { CheckboxGroup } from "@/components/CheckboxGroup";
import { RITUAL_OPTIONS, SERVICE_OPTIONS, labelFor } from "@/lib/directory-options";
import { ownerCopy } from "@/lib/owner-copy";
import type { Lang } from "@/lib/site";

type RitualPrice = { item_kind: string; item_key: string; price: string; currency: string; note: string; samagri_price: string; samagri_currency: string };
type Offering = { id: string; title: string; description: string; kind: string; price_amount: string; currency: string; delivery_time: string; status: string };
type Puja = { id: string; name: string; cost: string; currency: string; duration: string; notes: string; status: string };

export function ProviderOwnerEditor({
  lang,
  listing,
  prices,
  offerings,
  pujas,
}: {
  lang: Lang;
  listing: {
    id: string;
    kind: string;
    roles: string;
    full_name: string;
    bio: string;
    languages: string;
    city: string;
    region: string;
    country: string;
    address: string;
    rituals: string;
    rituals_other: string | null;
    services: string;
    services_other: string | null;
    offers_online: boolean;
    brings_samagri: boolean;
    samagri_price: string;
    samagri_currency: string;
    timings: string | null;
  };
  prices: RitualPrice[];
  offerings: Offering[];
  pujas: Puja[];
}) {
  const copy = ownerCopy(lang);
  const [open, setOpen] = useState<"profile" | "rituals" | "listings" | "">("");
  const [message, setMessage] = useState("");
  const practitioner = listing.kind !== "temple";
  const ritualOptions = RITUAL_OPTIONS.map(([key]) => ({ key, label: labelFor(RITUAL_OPTIONS, key, lang) }));
  const serviceOptions = SERVICE_OPTIONS.map(([key]) => ({ key, label: labelFor(SERVICE_OPTIONS, key, lang) }));

  async function saveProfile(form: HTMLFormElement) {
    const data = new FormData(form);
    const response = await fetch("/api/provider/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        listing_id: listing.id,
        full_name: String(data.get("full_name") ?? ""),
        bio: String(data.get("bio") ?? ""),
        languages: String(data.get("languages") ?? ""),
        city: String(data.get("city") ?? ""),
        region: String(data.get("region") ?? ""),
        country: String(data.get("country") ?? ""),
        address: String(data.get("address") ?? ""),
        timings: String(data.get("timings") ?? ""),
        rituals: data.getAll("rituals"),
        rituals_other: String(data.get("rituals_other") ?? ""),
        services: data.getAll("services"),
        services_other: String(data.get("services_other") ?? ""),
        offers_online: data.get("offers_online") === "on",
        brings_samagri: data.get("brings_samagri") === "on",
        samagri_price: String(data.get("samagri_price") ?? ""),
        samagri_currency: String(data.get("samagri_currency") ?? "USD"),
      }),
    });
    const photo = data.get("photo");
    if (response.ok && photo instanceof File && photo.size > 0) {
      const upload = new FormData();
      upload.set("image", photo);
      upload.set("listing_id", listing.id);
      await fetch("/api/provider/images", { method: "POST", body: upload });
      setMessage(copy.liveSoon);
    } else {
      setMessage(response.ok ? copy.saved : "Could not save.");
    }
    if (response.ok) window.location.reload();
  }

  return (
    <div className="owner-edit">
      <div className="owner-edit-bar">
        <button className="btn btn-primary" type="button" onClick={() => setOpen(open ? "" : "profile")}>
          {copy.editPage}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen("profile")}>{copy.edit}</button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen("rituals")}>{copy.edit} · {copy.rituals}</button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen("listings")}>{copy.addListing}</button>
      </div>
      {message ? <p role="status">{message}</p> : null}

      {open === "profile" ? (
        <form
          className="card grid gap-3 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void saveProfile(event.currentTarget);
          }}
        >
          <h2 className="font-serif text-2xl text-indigo">{copy.editPage}</h2>
          <label className="field">{copy.name}<input name="full_name" defaultValue={listing.full_name} required maxLength={120} /></label>
          <label className="field">{copy.photo}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
          <label className="field">{copy.about}<textarea name="bio" defaultValue={listing.bio} rows={4} /></label>
          <label className="field">{copy.languages}<input name="languages" defaultValue={listing.languages} /></label>
          <label className="field">{copy.city}<input name="city" defaultValue={listing.city} required /></label>
          <label className="field">{copy.region}<input name="region" defaultValue={listing.region} /></label>
          <label className="field">{copy.country}<input name="country" defaultValue={listing.country} required /></label>
          <label className="field">{copy.address}<input name="address" defaultValue={listing.address} required /></label>
          <label className="field">Timings<input name="timings" defaultValue={listing.timings ?? ""} /></label>
          {practitioner && listing.roles.includes("pandit") ? (
            <CheckboxGroup legend={copy.rituals} name="rituals" options={ritualOptions} otherName="rituals_other" otherPlaceholder="" selectAllLabel={lang === "hi" ? "सभी चुनें" : lang === "ne" ? "सबै छान्नुहोस्" : "Select all"} defaultSelected={listing.rituals.split(",").filter(Boolean)} defaultOther={listing.rituals_other ?? ""} />
          ) : null}
          {practitioner && listing.roles.includes("jyotish") ? (
            <CheckboxGroup legend={lang === "hi" ? "सेवाएँ" : lang === "ne" ? "सेवा" : "Services"} name="services" options={serviceOptions} otherName="services_other" otherPlaceholder="" selectAllLabel={lang === "hi" ? "सभी चुनें" : lang === "ne" ? "सबै छान्नुहोस्" : "Select all"} defaultSelected={listing.services.split(",").filter(Boolean)} defaultOther={listing.services_other ?? ""} />
          ) : null}
          <label className="flex items-center gap-2">
            <input type="checkbox" name="offers_online" defaultChecked={listing.offers_online} />
            {lang === "hi" ? "वर्चुअल / ऑनलाइन सेवा उपलब्ध" : lang === "ne" ? "भर्चुअल / अनलाइन सेवा उपलब्ध" : "Virtual / online services available"}
          </label>
          {practitioner ? (
            <label className="flex items-center gap-2">
              <input type="checkbox" name="brings_samagri" defaultChecked={listing.brings_samagri} />
              {lang === "hi" ? "पूजा सामग्री ला सकते हैं" : lang === "ne" ? "पूजा सामग्री ल्याउन सक्छ" : "Can bring puja samagri"}
            </label>
          ) : null}
          <button className="btn btn-primary w-fit" type="submit">{copy.save}</button>
        </form>
      ) : null}

      {open === "rituals" ? (
        <form
          className="card grid gap-3 p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const items = [
              ...listing.rituals.split(",").filter(Boolean).map((key) => ({ item_kind: "ritual", item_key: key })),
              ...(listing.rituals_other ? [{ item_kind: "ritual", item_key: "other" }] : []),
              ...listing.services.split(",").filter(Boolean).map((key) => ({ item_kind: "service", item_key: key })),
              ...(listing.services_other ? [{ item_kind: "service", item_key: "other" }] : []),
            ];
            void fetch("/api/provider/ritual-prices", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                listing_id: listing.id,
                prices: items.map((item) => ({
                  ...item,
                  price: String(data.get(`price-${item.item_kind}-${item.item_key}`) ?? ""),
                  currency: String(data.get(`currency-${item.item_kind}-${item.item_key}`) ?? "USD"),
                  note: String(data.get(`note-${item.item_kind}-${item.item_key}`) ?? ""),
                  samagri_price: String(data.get(`samagri-${item.item_kind}-${item.item_key}`) ?? ""),
                  samagri_currency: "USD",
                })),
                package_price: String(data.get("package_price") ?? listing.samagri_price),
                package_currency: listing.samagri_currency || "USD",
              }),
            }).then((response) => {
              setMessage(response.ok ? copy.saved : "Could not save.");
              if (response.ok) window.location.reload();
            });
          }}
        >
          <h2 className="font-serif text-2xl text-indigo">{copy.rituals}</h2>
          {[
            ...listing.rituals.split(",").filter(Boolean).map((key) => ({ item_kind: "ritual", item_key: key, label: labelFor(RITUAL_OPTIONS, key, lang) })),
            ...listing.services.split(",").filter(Boolean).map((key) => ({ item_kind: "service", item_key: key, label: labelFor(SERVICE_OPTIONS, key, lang) })),
          ].map((item) => {
            const saved = prices.find((row) => row.item_kind === item.item_kind && row.item_key === item.item_key);
            return (
              <fieldset key={`${item.item_kind}-${item.item_key}`} className="grid gap-2 rounded-xl border border-line p-3">
                <legend>{item.label}</legend>
                <input name={`price-${item.item_kind}-${item.item_key}`} defaultValue={saved?.price ?? ""} placeholder="Dakshina" />
                <input name={`currency-${item.item_kind}-${item.item_key}`} defaultValue={saved?.currency || "USD"} />
                <input name={`note-${item.item_kind}-${item.item_key}`} defaultValue={saved?.note ?? ""} />
                {listing.brings_samagri ? <input name={`samagri-${item.item_kind}-${item.item_key}`} defaultValue={saved?.samagri_price ?? ""} placeholder="Samagri" /> : null}
                <button
                  className="btn btn-ghost w-fit"
                  type="button"
                  onClick={() => {
                    const rituals = listing.rituals.split(",").filter((key) => key && !(item.item_kind === "ritual" && key === item.item_key));
                    const services = listing.services.split(",").filter((key) => key && !(item.item_kind === "service" && key === item.item_key));
                    void fetch("/api/provider/profile", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ listing_id: listing.id, rituals, services }),
                    }).then(() => window.location.reload());
                  }}
                >
                  {copy.remove}
                </button>
              </fieldset>
            );
          })}
          {listing.brings_samagri ? <input name="package_price" defaultValue={listing.samagri_price} placeholder="Samagri package" /> : null}
          <button className="btn btn-primary w-fit" type="submit">{copy.save}</button>
        </form>
      ) : null}

      {open === "listings" ? (
        <div className="grid gap-4">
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
                  listing_id: listing.id,
                  id: String(data.get("id") ?? ""),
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
                  upload.set("listing_id", listing.id);
                  await fetch("/api/provider/images", { method: "POST", body: upload });
                }
                setMessage(response.ok ? copy.liveSoon : "Could not save listing.");
                if (response.ok) window.location.reload();
              });
            }}
          >
            <h2 className="font-serif text-2xl text-indigo">{copy.addListing}</h2>
            <input type="hidden" name="id" defaultValue="" />
            <input name="title" required placeholder="Title" />
            <textarea name="description" />
            <select name="kind" defaultValue="product">
              <option value="product">Product</option>
              <option value="digital">PDF</option>
              <option value="service">Service</option>
            </select>
            <input name="price_amount" required placeholder="Price" />
            <input name="currency" defaultValue="USD" />
            <input name="delivery_time" required placeholder="Delivery time" />
            <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
            <button className="btn btn-primary w-fit" type="submit">{copy.save}</button>
          </form>
          {offerings.map((item) => (
            <article key={item.id} className="card grid gap-2 p-4">
              <p className="font-semibold">{item.title} · {item.price_amount} {item.currency}</p>
              {item.status !== "approved" ? <p className="text-sm">{copy.liveSoon}</p> : null}
              <div className="flex flex-wrap gap-2">
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => {
                    const title = window.prompt(copy.edit, item.title);
                    if (!title) return;
                    void fetch("/api/provider/offerings", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ ...item, listing_id: listing.id, title }),
                    }).then(() => window.location.reload());
                  }}
                >
                  {copy.edit}
                </button>
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => {
                    void fetch("/api/provider/offerings", {
                      method: "DELETE",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ id: item.id, listing_id: listing.id }),
                    }).then(() => window.location.reload());
                  }}
                >
                  {copy.delete}
                </button>
              </div>
            </article>
          ))}
          {listing.kind === "temple"
            ? pujas.map((puja) => (
                <article key={puja.id} className="card grid gap-2 p-4">
                  <p>{puja.name} · {puja.cost} {puja.currency}</p>
                  {puja.status !== "approved" ? <p className="text-sm">{copy.liveSoon}</p> : null}
                  <button
                    className="btn btn-ghost w-fit"
                    type="button"
                    onClick={() => {
                      void fetch("/api/provider/pujas", {
                        method: "DELETE",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ id: puja.id }),
                      }).then(() => window.location.reload());
                    }}
                  >
                    {copy.delete}
                  </button>
                </article>
              ))
            : null}
        </div>
      ) : null}
    </div>
  );
}
