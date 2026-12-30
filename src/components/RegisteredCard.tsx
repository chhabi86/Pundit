import Link from "next/link";
import type { PublicListing } from "@/lib/directory-listings";
import { labelFor, RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import type { Lang } from "@/lib/site";

export function virtualLabel(lang: Lang) {
  if (lang === "hi") return "वर्चुअल";
  if (lang === "ne") return "भर्चुअल";
  return "Virtual";
}

export function availableOnlineLabel(lang: Lang) {
  if (lang === "hi") return "ऑनलाइन उपलब्ध";
  if (lang === "ne") return "अनलाइन उपलब्ध";
  return "Available online";
}

export function RegisteredCard({ listing, lang, href }: { listing: PublicListing; lang: Lang; href: string }) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tags = [
    ...listing.rituals.split(",").filter(Boolean).map((key) => labelFor(RITUAL_OPTIONS, key, lang)),
    ...listing.services.split(",").filter(Boolean).map((key) => labelFor(SERVICE_OPTIONS, key, lang)),
  ].slice(0, 4);
  return (
    <article className="card p-5">
      <p className="text-sm font-semibold text-gold">{hi ? "माण्डव पंचांग में पंजीकृत" : ne ? "माण्डव पञ्चाङ्गमा दर्ता" : "Registered with Mandav Panchang"}</p>
      <h3 className="mt-1 font-serif text-2xl text-indigo">{listing.full_name}</h3>
      {listing.offers_online ? <p className="virtual-badge mt-2">{virtualLabel(lang)}</p> : null}
      <p className="mt-2 text-sm text-muted">{[listing.city, listing.region, listing.country].filter(Boolean).join(", ")}</p>
      {listing.distance_label ? <p className="mt-1 text-sm">{listing.distance_label}</p> : null}
      {listing.bio ? <p className="mt-3 leading-7">{listing.bio}</p> : null}
      {tags.length ? <p className="mt-2 text-sm">{tags.join(" · ")}</p> : null}
      <Link className="btn btn-primary mt-4" href={href}>{hi ? "प्रोफ़ाइल देखें" : ne ? "प्रोफाइल हेर्नुहोस्" : "View profile"}</Link>
    </article>
  );
}
