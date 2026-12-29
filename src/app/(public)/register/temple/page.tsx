import { PageBanner } from "@/components/PageBanner";
import { RegisterForm } from "@/components/RegisterForm";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/register/temple");
}

export default async function RegisterTemplePage() {
  const lang = await getLang();
  const ne = lang === "ne";
  const hi = lang === "hi";
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <PageBanner title={hi ? "मंदिर पंजीकरण" : ne ? "मन्दिर दर्ता" : "Temple registration"} lead={hi ? "मंदिर का विवरण और वहाँ होने वाली पूजा भेजें।" : ne ? "मन्दिरको विवरण र त्यहाँ हुने पूजा पठाउनुहोस्।" : "Send the temple details and the pujas offered there."} />
      <RegisterForm lang={lang} kind="temple" />
    </section>
  );
}
