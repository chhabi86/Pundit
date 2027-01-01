import { BlockedProfileGate, ProviderSafety } from "@/components/ProviderSafety";
import { ListingDetail } from "@/components/ListingDetail";
import { ListingOfferings } from "@/components/ListingOfferings";
import { ProfileMap } from "@/components/ProfileMap";
import { ProviderOwnerEditor } from "@/components/ProviderOwnerEditor";
import { RitualCharges } from "@/components/RitualCharges";
import { sql } from "@/lib/db";
import type { PublicListing } from "@/lib/directory-listings";
import { getProviderSession, ownsListing } from "@/lib/provider";
import type { Lang } from "@/lib/site";

export async function ProviderProfile({
  listing,
  lang,
  temple,
}: {
  listing: PublicListing;
  lang: Lang;
  temple: boolean;
}) {
  const samagri = await sql<{ brings_samagri: boolean; samagri_price: string; samagri_currency: string; samagri_note: string }>(
    "select brings_samagri, samagri_price, samagri_currency, samagri_note from directory_listings where id = $1",
    [listing.id],
  ).catch(() => []);
  const session = await getProviderSession();
  const owner = ownsListing(session, listing.id);
  const prices = owner
    ? await sql<{ item_kind: string; item_key: string; price: string; currency: string; note: string; samagri_price: string; samagri_currency: string }>(
        "select item_kind, item_key, price, currency, note, samagri_price, samagri_currency from provider_ritual_prices where listing_id = $1",
        [listing.id],
      ).catch(() => [])
    : [];
  const offerings = owner
    ? await sql<{ id: string; title: string; description: string; kind: string; price_amount: string; currency: string; delivery_time: string; status: string }>(
        "select id, title, description, kind, price_amount, currency, delivery_time, status from provider_offerings where listing_id = $1 order by created_at desc",
        [listing.id],
      ).catch(() => [])
    : [];
  const pujas = owner && temple
    ? await sql<{ id: string; name: string; cost: string; currency: string; duration: string; notes: string; status: string }>(
        "select id, name, cost, currency, duration, notes, status from temple_pujas where listing_id = $1 order by created_at desc",
        [listing.id],
      ).catch(() => [])
    : [];

  return (
    <BlockedProfileGate listingId={listing.id} lang={lang} name={listing.full_name}>
    <div className="grid gap-4">
      <ProviderSafety listingId={listing.id} lang={lang} name={listing.full_name} />
      {owner ? (
        <ProviderOwnerEditor
          lang={lang}
          listing={{
            id: listing.id,
            kind: listing.kind,
            roles: listing.roles,
            full_name: listing.full_name,
            bio: listing.bio,
            languages: listing.languages,
            city: listing.city,
            region: listing.region,
            country: listing.country,
            address: listing.address,
            rituals: listing.rituals,
            rituals_other: listing.rituals_other,
            services: listing.services,
            services_other: listing.services_other,
            offers_online: listing.offers_online,
            brings_samagri: Boolean(samagri[0]?.brings_samagri),
            samagri_price: samagri[0]?.samagri_price ?? "",
            samagri_currency: samagri[0]?.samagri_currency ?? "USD",
            timings: listing.timings,
          }}
          prices={prices}
          offerings={offerings}
          pujas={pujas}
        />
      ) : null}
      <div className="provider-profile">
        <aside className="provider-profile-side">
          <ListingDetail listing={listing} lang={lang} samagri={samagri[0] ?? null} owner={owner} />
          <ProfileMap listing={listing} lang={lang} />
        </aside>
        <div className="provider-profile-main">
          <RitualCharges listing={listing} lang={lang} showSamagri={Boolean(samagri[0]?.brings_samagri)} owner={owner} />
          <ListingOfferings listingId={listing.id} lang={lang} temple={temple} owner={owner} />
        </div>
      </div>
    </div>
    </BlockedProfileGate>
  );
}
