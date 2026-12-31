import { KundliChat } from "@/components/KundliChat";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/chat");
}

export default async function ChatPage() {
  const lang = await getLang();
  const title = lang === "ne" ? "कुण्डली सहायक" : lang === "hi" ? "कुंडली सहायक" : "Kundli assistant";
  const lead = lang === "ne" ? "कुण्डली बनाउनुहोस् र प्रश्न सोध्नुहोस्।" : lang === "hi" ? "कुंडली बनाएँ और प्रश्न पूछें।" : "Calculate your kundli and ask questions.";
  return <section className="shell py-12"><PageBanner title={title} lead={lead} /><div className="mt-8"><KundliChat lang={lang} /></div></section>;
}
