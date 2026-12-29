import Link from "next/link";
import type { PublicListing } from "@/lib/directory-listings";
import { labelFor, RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import type { Lang } from "@/lib/site";

export function RegisteredCard({ listing, lang, href }: { listing: PublicListing; lang: Lang; href: string }) {
  const ne = lang === "ne";
  const tags = [
    ...listing.rituals.split(",").filter(Boolean).map((key) => labelFor(RITUAL_OPTIONS, key, lang)),
    ...listing.services.split(",").filter(Boolean).map((key) => labelFor(SERVICE_OPTIONS, key, lang)),
  ].slice(0, 4);
  return (
    <article className="card p-5">
      <p className="text-sm font-semibold text-gold">{ne ? "माण्डव पञ्चाङ्गमा दर्ता" : "Registered with Mandav Panchang"}</p>
      <h3 className="mt-1 font-serif text-2xl text-indigo">{listing.full_name}</h3>
      <p className="mt-2 text-sm text-muted">{[listing.city, listing.region, listing.country].filter(Boolean).join(", ")}</p>
      {listing.bio ? <p className="mt-3 leading-7">{listing.bio}</p> : null}
      {tags.length ? <p className="mt-2 text-sm">{tags.join(" · ")}</p> : null}
      <Link className="btn btn-primary mt-4" href={href}>{ne ? "प्रोफाइल हेर्नुहोस्" : "View profile"}</Link>
    </article>
  );
}
