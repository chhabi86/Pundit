import { notFound } from "next/navigation";
import { ListingDetail } from "@/components/ListingDetail";
import { ListingOfferings } from "@/components/ListingOfferings";
import { getApprovedListing } from "@/lib/directory-listings";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getApprovedListing(id);
  const name = listing?.full_name ?? "Temple";
  return pageMetadata(`/temples/${id}`, {
    title: `${name} – Mandav Panchang`,
    description: `Mandav Panchang profile for ${name}.`,
  });
}

export default async function TempleProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getApprovedListing(id);
  if (!listing || listing.kind !== "temple") notFound();
  return (
    <section className="shell py-12">
      <ListingDetail listing={listing} lang={await getLang()} />
      <ListingOfferings listingId={listing.id} lang={await getLang()} temple />
    </section>
  );
}
