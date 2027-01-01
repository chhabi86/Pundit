import { ContentReport } from "@/components/ContentReport";
import { OrderForm } from "@/components/OrderForm";
import { sql } from "@/lib/db";
import { pageDigits, sampleImageFor } from "@/lib/sample-images";
import type { Lang } from "@/lib/site";

export async function ListingOfferings({ listingId, lang, temple, owner = false }: { listingId: string; lang: Lang; temple: boolean; owner?: boolean }) {
  const offerings = await sql<{
    id: string;
    title: string;
    description: string;
    kind: string;
    price_amount: string;
    currency: string;
    delivery_time: string;
    status: string;
  }>(
    owner
      ? "select id, title, description, kind, price_amount, currency, delivery_time, status from provider_offerings where listing_id = $1 and status <> 'rejected' order by created_at desc"
      : "select id, title, description, kind, price_amount, currency, delivery_time, status from provider_offerings where listing_id = $1 and status = 'approved' order by created_at desc",
    [listingId],
  ).catch(() => []);
  const images = await sql<{ id: string; offering_id: string | null }>(
    owner
      ? "select id, offering_id from provider_images where listing_id = $1 and status <> 'rejected'"
      : "select id, offering_id from provider_images where listing_id = $1 and status = 'approved'",
    [listingId],
  ).catch(() => []);
  const pujas = temple
    ? await sql<{ id: string; name: string; cost: string; currency: string; duration: string; notes: string; status: string }>(
        owner
          ? "select id, name, cost, currency, duration, notes, status from temple_pujas where listing_id = $1 and status <> 'rejected' order by name"
          : "select id, name, cost, currency, duration, notes, status from temple_pujas where listing_id = $1 and status = 'approved' order by name",
        [listingId],
      ).catch(() => [])
    : [];
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const sampleLabel = tx("Sample image", "नमुना तस्बिर", "नमूना चित्र");

  return (
    <div id="offerings" className="listing-grid">
      {owner ? (
        <p className="owner-inline-edit listing-owner-actions">
          {tx("Edit", "सम्पादन", "संपादित करें")} · {tx("+ Add listing", "+ सूची थप्नुहोस्", "+ सूची जोड़ें")}
        </p>
      ) : null}
      {offerings.map((item) => {
        const photo = images.find((image) => image.offering_id === item.id);
        const src = photo ? `/api/provider/images/${photo.id}` : sampleImageFor(item.kind, `${item.title} ${item.description}`);
        return (
          <article key={item.id} className="card listing-card">
            <div className="listing-card-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" />
              {photo ? null : <span className="sample-image-label">{sampleLabel}</span>}
            </div>
            <div className="listing-card-body">
              <h2 className="font-serif text-2xl text-indigo">{item.title}</h2>
              {owner && item.status !== "approved" ? <p className="text-sm">{tx("Live in about a minute", "करिब एक मिनेटमा लाइभ", "लगभग एक मिनट में लाइव")}</p> : null}
              {item.description ? <p className="listing-card-copy">{item.description}</p> : null}
              <p className="listing-card-meta">
                {pageDigits(item.price_amount, lang)} {item.currency}
                {item.delivery_time ? ` · ${pageDigits(item.delivery_time, lang)}` : ""}
              </p>
              <OrderForm lang={lang} listingId={listingId} offeringId={item.id} actionLabel={tx("Order", "अर्डर गर्नुहोस्", "ऑर्डर करें")} />
              <ContentReport lang={lang} targetType="offering" targetId={item.id} listingId={listingId} excerpt={item.title} />
              {photo ? <ContentReport lang={lang} targetType="image" targetId={photo.id} listingId={listingId} excerpt={item.title} /> : null}
            </div>
          </article>
        );
      })}
      {pujas.map((puja) => (
        <article key={puja.id} className="card listing-card">
          <div className="listing-card-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sampleImageFor("temple", `${puja.name} ${puja.notes}`)} alt="" />
            <span className="sample-image-label">{sampleLabel}</span>
          </div>
          <div className="listing-card-body">
            <h2 className="font-serif text-2xl text-indigo">{puja.name}</h2>
            {puja.notes ? <p className="listing-card-copy">{puja.notes}</p> : null}
            <p className="listing-card-meta">
              {pageDigits(puja.cost, lang)} {puja.currency}
              {puja.duration ? ` · ${pageDigits(puja.duration, lang)}` : ""}
            </p>
            <OrderForm lang={lang} listingId={listingId} pujaId={puja.id} actionLabel={tx("Order", "अर्डर गर्नुहोस्", "ऑर्डर करें")} />
            <ContentReport lang={lang} targetType="puja" targetId={puja.id} listingId={listingId} excerpt={puja.name} />
          </div>
        </article>
      ))}
    </div>
  );
}
