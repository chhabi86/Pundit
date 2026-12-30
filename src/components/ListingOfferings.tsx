import { OrderForm } from "@/components/OrderForm";
import { sql } from "@/lib/db";
import type { Lang } from "@/lib/site";

export async function ListingOfferings({ listingId, lang, temple }: { listingId: string; lang: Lang; temple: boolean }) {
  const offerings = await sql<{
    id: string;
    title: string;
    description: string;
    kind: string;
    price_amount: string;
    currency: string;
    delivery_time: string;
  }>("select id, title, description, kind, price_amount, currency, delivery_time from provider_offerings where listing_id = $1 and status = 'approved' order by created_at desc", [listingId]).catch(() => []);
  const images = await sql<{ id: string; offering_id: string | null }>(
    "select id, offering_id from provider_images where listing_id = $1 and status = 'approved'",
    [listingId],
  ).catch(() => []);
  const pujas = temple
    ? await sql<{ id: string; name: string; cost: string; currency: string; duration: string; notes: string }>(
        "select id, name, cost, currency, duration, notes from temple_pujas where listing_id = $1 and status = 'approved' order by name",
        [listingId],
      ).catch(() => [])
    : [];
  const samagri = await sql<{ brings_samagri: boolean; samagri_price: string; samagri_currency: string }>(
    "select brings_samagri, samagri_price, samagri_currency from directory_listings where id = $1",
    [listingId],
  ).catch(() => []);
  const hi = lang === "hi";
  const ne = lang === "ne";

  return (
    <div className="mt-6 grid gap-4">
      {samagri[0]?.brings_samagri ? (
        <p className="card p-4">
          {hi ? "यह प्रदाता पूजा सामग्री ला सकता है।" : ne ? "यो प्रदायकले पूजा सामग्री ल्याउन सक्छ।" : "This provider can bring puja samagri."}
          {samagri[0].samagri_price ? ` ${samagri[0].samagri_price} ${samagri[0].samagri_currency}` : ""}
        </p>
      ) : null}
      {offerings.map((item) => (
        <article key={item.id} className="card grid gap-2 p-5">
          <h2 className="font-serif text-2xl text-indigo">{item.title}</h2>
          <p>{item.description}</p>
          <p>{item.price_amount} {item.currency} · {item.delivery_time}</p>
          <div className="flex flex-wrap gap-2">
            {images.filter((image) => image.offering_id === item.id).map((image) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={image.id} src={`/api/provider/images/${image.id}`} alt="" className="h-28 w-28 rounded object-cover" />
            ))}
          </div>
          <OrderForm lang={lang} listingId={listingId} offeringId={item.id} actionLabel={item.kind === "service" ? (hi ? "बुक करें" : ne ? "बुक गर्नुहोस्" : "Book") : (hi ? "ऑर्डर करें" : ne ? "अर्डर गर्नुहोस्" : "Order")} />
        </article>
      ))}
      {pujas.map((puja) => (
        <article key={puja.id} className="card grid gap-2 p-5">
          <h2 className="font-serif text-2xl text-indigo">{puja.name}</h2>
          <p>{puja.cost} {puja.currency}{puja.duration ? ` · ${puja.duration}` : ""}</p>
          {puja.notes ? <p>{puja.notes}</p> : null}
          <OrderForm lang={lang} listingId={listingId} pujaId={puja.id} actionLabel={hi ? "बुक करें" : ne ? "बुक गर्नुहोस्" : "Book"} />
        </article>
      ))}
    </div>
  );
}
