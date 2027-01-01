import Link from "next/link";
import { ContactLink } from "@/components/ContactLink";
import type { NearbyGuide } from "@/lib/lagan-nearby";
import type { Lang } from "@/lib/site";

function digits(value: string, lang: Lang) {
  return lang === "en" ? value : value.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit);
}

export function LaganNearby({
  lang,
  guide,
  phone,
  email,
}: {
  lang: Lang;
  guide: NearbyGuide | null;
  phone: string;
  email: string;
}) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  return (
    <section className="lagan-nearby card">
      <h2>{tx("Have further questions?", "थप प्रश्न छ?", "और प्रश्न हैं?")}</h2>
      {guide ? (
        <>
          <p>
            {guide.name}
            {" · "}
            {guide.role === "pandit" ? tx("Pandit", "पण्डित", "पंडित") : tx("Jyotish", "ज्योतिष", "ज्योतिष")}
            {" · "}
            {guide.distanceLabel}
          </p>
          {guide.phone ? <p><a href={`tel:${guide.phone.replace(/[^\d+]/g, "")}`}>{digits(guide.phone, lang)}</a></p> : null}
          {guide.whatsapp ? <p>{tx("WhatsApp", "व्हाट्सएप", "व्हाट्सऐप")}: {digits(guide.whatsapp, lang)}</p> : null}
          {guide.email ? <p><ContactLink kind="email" value={guide.email} /></p> : null}
          {!guide.phone && !guide.email && !guide.whatsapp ? (
            <p>{tx("Contact details are on the profile.", "सम्पर्क विवरण प्रोफाइलमा छ।", "संपर्क विवरण प्रोफ़ाइल पर है।")}</p>
          ) : null}
          <p>
            <Link className="btn btn-primary" href={guide.href}>
              {tx("View profile and booking", "प्रोफाइल र बुकिङ हेर्नुहोस्", "प्रोफ़ाइल और बुकिंग देखें")}
            </Link>
          </p>
        </>
      ) : (
        <>
          <p>{tx("No approved jyotish or pandit is listed within 50 miles. Contact Mandav Panchang.", "५० माइलभित्र स्वीकृत ज्योतिष वा पण्डित भेटिएन। माण्डव पञ्चाङ्गमा सम्पर्क गर्नुहोस्।", "५० मील के भीतर स्वीकृत ज्योतिष या पंडित नहीं मिला। मांडव पंचांग से संपर्क करें।")}</p>
          {phone ? <p><a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{digits(phone, lang)}</a></p> : null}
          {email ? <p><ContactLink kind="email" value={email} /></p> : null}
        </>
      )}
    </section>
  );
}
