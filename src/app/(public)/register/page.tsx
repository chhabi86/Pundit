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
  const hi = lang === "hi";
  const choices = [
    ["/register/pandit", hi ? "पंडित पंजीकरण" : ne ? "पण्डित दर्ता" : "Register as a pandit", hi ? "कर्म और पूजा करने वाले पुरोहित" : ne ? "कर्मकाण्ड र पूजा गर्ने पुरोहित" : "Priests who perform rituals and pujas"],
    ["/register/jyotish", hi ? "ज्योतिष पंजीकरण" : ne ? "ज्योतिष दर्ता" : "Register as a Jyotish", hi ? "कुंडली, साइत और परामर्श" : ne ? "कुण्डली, साइत र परामर्श" : "Kundli, sait, and consultation"],
    ["/register/temple", hi ? "मंदिर पंजीकरण" : ne ? "मन्दिर दर्ता" : "Register a temple", hi ? "मंदिर और वहाँ होने वाली पूजा" : ne ? "मन्दिर र त्यहाँ हुने पूजा" : "Temples and the pujas offered there"],
  ] as const;
  return (
    <section className="shell py-12">
      <PageBanner
        title={hi ? "पंजीकरण" : ne ? "दर्ता" : "Register"}
        lead={hi ? "पंडित, ज्योतिषी या मंदिर दर्ज करें। स्वीकृति के बाद सूची में पहले दिखते हैं।" : ne ? "पण्डित, ज्योतिषी वा मन्दिर दर्ता गर्नुहोस्। स्वीकृत भएपछि सूचीमा पहिले देखिन्छ।" : "Register a pandit, Jyotish, or temple. Approved profiles appear first in the directory."}
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {choices.map(([href, title, lead]) => (
          <Link key={href} href={href} className="card p-6 no-underline">
            <h2 className="font-serif text-3xl text-indigo">{title}</h2>
            <p className="mt-3 leading-7 text-muted">{lead}</p>
          </Link>
        ))}
      </div>
      <p className="mt-6">
        <Link href="/provider">{hi ? "पहिले दर्ता भइसकेको छ? प्रदाता प्रवेश" : ne ? "पहिले दर्ता भइसकेको छ? प्रदायक प्रवेश" : "Already registered? Provider sign-in"}</Link>
      </p>
    </section>
  );
}
