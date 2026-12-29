import { PageBanner } from "@/components/PageBanner";
import { RegisterForm } from "@/components/RegisterForm";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/register/pandit");
}

export default async function RegisterPanditPage() {
  const lang = await getLang();
  const ne = lang === "ne";
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <PageBanner title={ne ? "पण्डित दर्ता" : "Pandit registration"} lead={ne ? "आफूले गर्ने कर्मकाण्ड छान्नुहोस्। ज्योतिषी पनि हो भने त्यो भूमिका पनि छान्न सकिन्छ।" : "Choose the rituals you perform. You can also mark yourself as a Jyotish."} />
      <RegisterForm lang={lang} kind="pandit" />
    </section>
  );
}
