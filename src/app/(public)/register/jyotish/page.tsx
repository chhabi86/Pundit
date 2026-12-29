import { PageBanner } from "@/components/PageBanner";
import { RegisterForm } from "@/components/RegisterForm";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/register/jyotish");
}

export default async function RegisterJyotishPage() {
  const lang = await getLang();
  const ne = lang === "ne";
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <PageBanner title={ne ? "ज्योतिष दर्ता" : "Jyotish registration"} lead={ne ? "आफ्ना ज्योतिष सेवा छान्नुहोस्। पण्डित पनि हो भने कर्मकाण्ड पनि छान्न सकिन्छ।" : "Choose the Jyotish services you offer. You can also mark yourself as a pandit."} />
      <RegisterForm lang={lang} kind="jyotish" />
    </section>
  );
}
