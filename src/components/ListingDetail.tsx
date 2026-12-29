import { ContactLink } from "@/components/ContactLink";
import type { PublicListing } from "@/lib/directory-listings";
import { labelFor, RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import type { Lang } from "@/lib/site";

export function ListingDetail({ listing, lang }: { listing: PublicListing; lang: Lang }) {
  const ne = lang === "ne";
  const rituals = listing.rituals.split(",").filter(Boolean).map((key) => labelFor(RITUAL_OPTIONS, key, lang));
  const services = listing.services.split(",").filter(Boolean).map((key) => labelFor(SERVICE_OPTIONS, key, lang));
  const whatsapp = listing.whatsapp ? listing.whatsapp.replace(/[^\d]/g, "") : "";
  return (
    <article className="card p-6">
      <p className="text-sm font-semibold text-gold">{ne ? "माण्डव पञ्चाङ्गमा दर्ता" : "Registered with Mandav Panchang"}</p>
      <h1 className="mt-2 font-serif text-4xl text-indigo">{listing.full_name}</h1>
      {listing.photo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={listing.photo_url} alt="" className="mt-4 h-28 w-28 rounded-full object-cover" />
      ) : null}
      <p className="mt-3 text-muted">{[listing.address, listing.city, listing.region, listing.country].filter(Boolean).join(", ")}</p>
      {listing.deity ? <p className="mt-2">{listing.deity}</p> : null}
      {listing.bio ? <p className="mt-4 leading-7">{listing.bio}</p> : null}
      {rituals.length || listing.rituals_other ? <p className="mt-3">{ne ? "कर्मकाण्ड" : "Rituals"}: {[...rituals, listing.rituals_other].filter(Boolean).join(", ")}</p> : null}
      {services.length || listing.services_other ? <p className="mt-2">{ne ? "सेवा" : "Services"}: {[...services, listing.services_other].filter(Boolean).join(", ")}</p> : null}
      {listing.languages ? <p className="mt-2">{ne ? "भाषा" : "Languages"}: {listing.languages}</p> : null}
      {listing.timings ? <p className="mt-2">{ne ? "समय" : "Timings"}: {listing.timings}</p> : null}
      {listing.fee_range ? <p className="mt-2">{ne ? "शुल्क" : "Fee"}: {listing.fee_range}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        {listing.phone ? <a className="btn btn-primary" href={`tel:${listing.phone.replace(/[^\d+]/g, "")}`}>{ne ? "फोन" : "Call"}</a> : null}
        {listing.email ? <a className="btn btn-ghost" href={`mailto:${listing.email}`}>{ne ? "इमेल" : "Email"}</a> : null}
        {whatsapp ? <a className="btn btn-ghost" href={`https://wa.me/${whatsapp}`} rel="noreferrer">{ne ? "व्हाट्सएप" : "WhatsApp"}</a> : null}
        {listing.website ? <a className="btn btn-ghost" href={listing.website} rel="noreferrer">{ne ? "वेबसाइट" : "Website"}</a> : null}
      </div>
      {listing.phone ? <p className="mt-3 text-sm"><ContactLink kind="phone" value={listing.phone} /></p> : null}
      {listing.email ? <p className="text-sm"><ContactLink kind="email" value={listing.email} /></p> : null}
    </article>
  );
}
