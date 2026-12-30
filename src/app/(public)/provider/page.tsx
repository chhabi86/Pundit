import { ProviderDashboard } from "@/components/ProviderDashboard";
import { ProviderSignIn } from "@/components/ProviderSignIn";
import { sql } from "@/lib/db";
import { labelFor, RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import { getLang } from "@/lib/lang";
import { getProviderSession } from "@/lib/provider";
import type { DocTemplate } from "@/lib/provider-docs";

export default async function ProviderPage() {
  const lang = await getLang();
  const session = await getProviderSession();
  if (!session) {
    return (
      <section className="shell py-12">
        <ProviderSignIn lang={lang} />
      </section>
    );
  }
  const listing = session.listing as typeof session.listing & { brings_samagri?: boolean; samagri_price?: string; samagri_currency?: string; samagri_note?: string };
  const ritualItems = [
    ...listing.rituals.split(",").filter(Boolean).map((key) => ({ item_kind: "ritual", item_key: key, label: labelFor(RITUAL_OPTIONS, key, lang) })),
    ...(listing.rituals_other ? [{ item_kind: "ritual", item_key: "other", label: listing.rituals_other }] : []),
    ...listing.services.split(",").filter(Boolean).map((key) => ({ item_kind: "service", item_key: key, label: labelFor(SERVICE_OPTIONS, key, lang) })),
    ...(listing.services_other ? [{ item_kind: "service", item_key: "other", label: listing.services_other }] : []),
  ];
  const ritualPrices = await sql<{ item_kind: string; item_key: string; price: string; currency: string; note: string; samagri_price: string; samagri_currency: string }>(
    "select item_kind, item_key, price, currency, note, samagri_price, samagri_currency from provider_ritual_prices where listing_id = $1",
    [listing.id],
  ).catch(() => []);
  const samagriNote = await sql<{ samagri_note: string }>("select samagri_note from directory_listings where id = $1", [listing.id]).catch(() => []);
  const offerings = await sql<{ id: string; title: string; kind: string; price_amount: string; currency: string; delivery_time: string; status: string }>(
    "select id, title, kind, price_amount, currency, delivery_time, status from provider_offerings where listing_id = $1 order by created_at desc",
    [listing.id],
  );
  const pujas = await sql<{ id: string; name: string; cost: string; currency: string; duration: string; notes: string; status: string }>(
    "select id, name, cost, currency, duration, notes, status from temple_pujas where listing_id = $1 order by created_at desc",
    [listing.id],
  );
  const orders = await sql<{ id: string; name: string; email: string | null; phone: string | null; quantity: string; needed_on: string; note: string; status: string }>(
    "select id, name, email, phone, quantity, needed_on, note, status from provider_orders where listing_id = $1 order by created_at desc",
    [listing.id],
  );
  const templates = await sql<DocTemplate>(
    "select id, slug, name_en, name_ne, name_hi, languages, fields_json, layout_json, engine, active from document_templates where active = true order by name_en",
  );
  return (
    <section className="shell py-12">
      <ProviderDashboard
        lang={lang}
        listing={{
          id: listing.id,
          kind: listing.kind,
          roles: listing.roles,
          full_name: listing.full_name,
          bio: listing.bio,
          languages: listing.languages,
          fee_range: listing.fee_range,
          timings: listing.timings,
          brings_samagri: Boolean(listing.brings_samagri),
          samagri_price: listing.samagri_price ?? "",
          samagri_currency: listing.samagri_currency ?? "USD",
          samagri_note: samagriNote[0]?.samagri_note ?? "",
          offers_online: Boolean(listing.offers_online),
        }}
        ritualItems={ritualItems}
        ritualPrices={ritualPrices}
        offerings={offerings}
        pujas={pujas}
        orders={orders}
        templates={templates}
      />
    </section>
  );
}
