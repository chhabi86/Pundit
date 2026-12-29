import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/register");
}

export default async function RegisterPage() {
  const lang = await getLang();
  const ne = lang === "ne";
  const choices = [
    ["/register/pandit", ne ? "पण्डित दर्ता" : "Register as a pandit", ne ? "कर्मकाण्ड र पूजा गर्ने पुरोहित" : "Priests who perform rituals and pujas"],
    ["/register/jyotish", ne ? "ज्योतिष दर्ता" : "Register as a Jyotish", ne ? "कुण्डली, साइत र परामर्श" : "Kundli, sait, and consultation"],
    ["/register/temple", ne ? "मन्दिर दर्ता" : "Register a temple", ne ? "मन्दिर र त्यहाँ हुने पूजा" : "Temples and the pujas offered there"],
  ] as const;
  return (
    <section className="shell py-12">
      <PageBanner
        title={ne ? "दर्ता" : "Register"}
        lead={ne ? "पण्डित, ज्योतिषी वा मन्दिर दर्ता गर्नुहोस्। स्वीकृत भएपछि सूचीमा पहिले देखिन्छ।" : "Register a pandit, Jyotish, or temple. Approved profiles appear first in the directory."}
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {choices.map(([href, title, lead]) => (
          <Link key={href} href={href} className="card p-6 no-underline">
            <h2 className="font-serif text-3xl text-indigo">{title}</h2>
            <p className="mt-3 leading-7 text-muted">{lead}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
