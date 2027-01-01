import { ContentReport } from "@/components/ContentReport";
import { ContactLink } from "@/components/ContactLink";
import type { PublicListing } from "@/lib/directory-listings";
import { labelFor, RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import { pageDigits } from "@/lib/sample-images";
import type { Lang } from "@/lib/site";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = (parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "");
  return letters.toUpperCase() || "M";
}

function splitBadges(value: string) {
  return value
    .split(/[,/|]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function ChipIcon({ kind }: { kind: "ritual" | "service" | "place" | "language" }) {
  if (kind === "language") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="chip-icon">
        <path d="M3 4.5h10M5 4.5c.4 3.2 2 5.4 3 6.5M11 4.5c-.4 3.2-2 5.4-3 6.5M4 12.5h8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "place") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="chip-icon">
        <path d="M8 14s4.2-3.4 4.2-6.4A4.2 4.2 0 0 0 3.8 7.6C3.8 10.6 8 14 8 14z" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="8" cy="7.5" r="1.3" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "service") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="chip-icon">
        <circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M8 4.6v3.6l2.2 1.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="chip-icon">
      <path d="M8 2.4c1.5 1.8 2.3 3.2 1.2 5.2-.6 1.1-1.8 1.1-2.4 0C5.7 5.6 6.5 4.2 8 2.4z" fill="currentColor" />
      <path d="M4.2 12.8h7.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function ListingDetail({
  listing,
  lang,
  samagri,
  owner = false,
}: {
  listing: PublicListing;
  lang: Lang;
  samagri?: { brings_samagri: boolean; samagri_price: string; samagri_currency: string; samagri_note?: string } | null;
  owner?: boolean;
}) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const whatsapp = listing.whatsapp ? listing.whatsapp.replace(/[^\d]/g, "") : "";
  const contactHref = listing.phone
    ? `tel:${listing.phone.replace(/[^\d+]/g, "")}`
    : listing.email
      ? `mailto:${listing.email}`
      : whatsapp
        ? `https://wa.me/${whatsapp}`
        : "#offerings";
  const rituals = [
    ...listing.rituals.split(",").filter(Boolean).map((key) => labelFor(RITUAL_OPTIONS, key, lang)),
    ...(listing.rituals_other ? [listing.rituals_other] : []),
  ];
  const services = [
    ...listing.services.split(",").filter(Boolean).map((key) => labelFor(SERVICE_OPTIONS, key, lang)),
    ...(listing.services_other ? [listing.services_other] : []),
  ];
  const languages = splitBadges(listing.languages);
  const places = [listing.city, listing.region, listing.country, listing.address].filter(Boolean);
  const bio = listing.bio.trim();
  const sentence = bio.match(/^(.+?[.!?।])\s+([\s\S]+)$/);
  const quote = sentence ? sentence[1] : bio;
  const rest = sentence ? sentence[2] : "";

  return (
    <article className="card provider-side-card">
      <div className="provider-hero">
        <p className="verified-ribbon">{tx("Registered with Mandav Panchang", "माण्डव पञ्चाङ्गमा दर्ता", "माण्डव पंचांग में पंजीकृत")}</p>
        {owner ? <p className="owner-inline-edit">{tx("Edit", "सम्पादन", "संपादित करें")}</p> : null}
        {listing.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={listing.photo_url} alt="" className="provider-avatar" />
        ) : (
          <div className="provider-avatar provider-avatar-initials" aria-hidden="true">{initials(listing.full_name)}</div>
        )}
        <h1 className="font-serif text-4xl text-indigo">{listing.full_name}</h1>
        {listing.photo_url ? <ContentReport lang={lang} targetType="image" targetId={listing.photo_url.split("/").pop() || listing.id} listingId={listing.id} excerpt={listing.full_name} /> : null}
        {listing.offers_online ? <p className="virtual-badge">{tx("Virtual", "भर्चुअल", "वर्चुअल")}</p> : null}
        {listing.deity ? <p className="provider-deity">{listing.deity}</p> : null}
        <div className="badge-row">
          {places.map((place) => (
            <span key={place} className="info-badge"><ChipIcon kind="place" />{place}</span>
          ))}
        </div>
        <div className="badge-row">
          {languages.map((language) => (
            <span key={language} className="info-badge"><ChipIcon kind="language" />{language}</span>
          ))}
        </div>
        {samagri?.brings_samagri ? (
          <div className="samagri-badge">
            <p>{tx("Can bring puja samagri", "पूजा सामग्री ल्याउन सक्छ", "पूजा सामग्री ला सकते हैं")}</p>
            {samagri.samagri_price ? (
              <p className="samagri-package">
                {tx("Samagri package", "सामग्री प्याकेज", "सामग्री पैकेज")}: {pageDigits(samagri.samagri_price, lang)} {samagri.samagri_currency || "USD"}
              </p>
            ) : null}
            {samagri.samagri_note ? <p className="text-sm">{samagri.samagri_note}</p> : null}
          </div>
        ) : null}
      </div>

      {bio ? (
        <section className="about-block">
          <h2>{tx("About", "परिचय", "परिचय")}</h2>
          <blockquote className="about-quote">{quote}</blockquote>
          {rest ? <p className="about-rest">{rest}</p> : null}
        </section>
      ) : null}

      {rituals.length || services.length ? (
        <section className="what-i-do">
          <h2>{tx("What I do", "म के गर्छु", "मेरा कार्य")}</h2>
          {rituals.length ? (
            <div className="chip-group">
              <h3>{tx("Rituals and pujas", "कर्मकाण्ड र पूजा", "कर्म और पूजा")}</h3>
              <div className="chip-row">
                {rituals.map((label) => (
                  <span key={label} className="work-chip"><ChipIcon kind="ritual" />{label}</span>
                ))}
              </div>
            </div>
          ) : null}
          {services.length ? (
            <div className="chip-group">
              <h3>{tx("Jyotish services", "ज्योतिष सेवा", "ज्योतिष सेवाएँ")}</h3>
              <div className="chip-row">
                {services.map((label) => (
                  <span key={label} className="work-chip"><ChipIcon kind="service" />{label}</span>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {listing.timings ? <p className="provider-timing">{tx("Timings", "समय", "समय")}: {pageDigits(listing.timings, lang)}</p> : null}

      <div className="provider-actions">
        <a className="btn btn-primary" href={contactHref}>{tx("Book or contact", "बुक वा सम्पर्क", "बुक या संपर्क")}</a>
        {listing.phone ? <a className="btn btn-ghost" href={`tel:${listing.phone.replace(/[^\d+]/g, "")}`}>{tx("Call", "फोन", "फ़ोन")}</a> : null}
        {listing.email ? <a className="btn btn-ghost" href={`mailto:${listing.email}`}>{tx("Email", "इमेल", "ईमेल")}</a> : null}
        {whatsapp ? <a className="btn btn-ghost" href={`https://wa.me/${whatsapp}`} rel="noreferrer">{tx("WhatsApp", "व्हाट्सएप", "व्हाट्सऐप")}</a> : null}
        {listing.website ? <a className="btn btn-ghost" href={listing.website} rel="noreferrer">{tx("Website", "वेबसाइट", "वेबसाइट")}</a> : null}
      </div>
      {listing.phone || listing.email ? (
        <div className="provider-contact-lines">
          {listing.phone ? <p><ContactLink kind="phone" value={listing.phone} /></p> : null}
          {listing.email ? <p><ContactLink kind="email" value={listing.email} /></p> : null}
        </div>
      ) : null}
    </article>
  );
}
