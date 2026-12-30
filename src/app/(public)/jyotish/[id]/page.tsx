import { notFound } from "next/navigation";
import { ListingDetail } from "@/components/ListingDetail";
import { ListingOfferings } from "@/components/ListingOfferings";
import { getApprovedListing } from "@/lib/directory-listings";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getApprovedListing(id);
  const name = listing?.full_name ?? "Jyotish";
  return pageMetadata(`/jyotish/${id}`, {
    title: `${name} – Mandav Panchang`,
    description: `Mandav Panchang profile for ${name}.`,
  });
}

export default async function JyotishProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getApprovedListing(id);
  if (!listing || listing.kind !== "practitioner" || !listing.roles.split(",").includes("jyotish")) notFound();
  return (
    <section className="shell py-12">
      <ListingDetail listing={listing} lang={await getLang()} />
      <ListingOfferings listingId={listing.id} lang={await getLang()} temple={false} />
    </section>
  );
}
