import { ListingDetail } from "@/components/ListingDetail";
import { ListingOfferings } from "@/components/ListingOfferings";
import { ProfileMap } from "@/components/ProfileMap";
import { RitualCharges } from "@/components/RitualCharges";
import { sql } from "@/lib/db";
import type { PublicListing } from "@/lib/directory-listings";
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

  return (
    <div className="provider-profile">
      <aside className="provider-profile-side">
        <ListingDetail listing={listing} lang={lang} samagri={samagri[0] ?? null} />
        <ProfileMap listing={listing} lang={lang} />
      </aside>
      <div className="provider-profile-main">
        <RitualCharges listing={listing} lang={lang} showSamagri={Boolean(samagri[0]?.brings_samagri)} />
        <ListingOfferings listingId={listing.id} lang={lang} temple={temple} />
      </div>
    </div>
  );
}
