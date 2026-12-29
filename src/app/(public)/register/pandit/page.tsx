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
  const hi = lang === "hi";
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <PageBanner title={hi ? "पंडित पंजीकरण" : ne ? "पण्डित दर्ता" : "Pandit registration"} lead={hi ? "जो कर्म आप करते हैं उन्हें चुनें। ज्योतिष भी हों तो वह भूमिका भी चुन सकते हैं।" : ne ? "आफूले गर्ने कर्मकाण्ड छान्नुहोस्। ज्योतिषी पनि हो भने त्यो भूमिका पनि छान्न सकिन्छ।" : "Choose the rituals you perform. You can also mark yourself as a Jyotish."} />
      <RegisterForm lang={lang} kind="pandit" />
    </section>
  );
}
