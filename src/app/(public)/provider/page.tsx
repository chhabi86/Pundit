import { ProviderDashboard } from "@/components/ProviderDashboard";
import { ProviderSignIn } from "@/components/ProviderSignIn";
import { sql } from "@/lib/db";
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
  const listing = session.listing as typeof session.listing & { brings_samagri?: boolean; samagri_price?: string; samagri_currency?: string };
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
          full_name: listing.full_name,
          bio: listing.bio,
          languages: listing.languages,
          fee_range: listing.fee_range,
          timings: listing.timings,
          brings_samagri: Boolean(listing.brings_samagri),
          samagri_price: listing.samagri_price ?? "",
          samagri_currency: listing.samagri_currency ?? "USD",
        }}
        offerings={offerings}
        pujas={pujas}
        orders={orders}
        templates={templates}
      />
    </section>
  );
}
