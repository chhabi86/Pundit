import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/privacy");
}

function digits(value: string, ne: boolean) {
  return ne ? value.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : value;
}

export default async function PrivacyPage() {
  const lang = await getLang();
  const profile = await getProfile();
  const ne = lang === "ne";
  const updated = digits("29 December 2026", ne);
  const email = profile.email || "ask@mandavpanchang.com";
  const phone = profile.phone || "+1 214-828-7716";

  return (
    <section className="shell py-12">
      <PageBanner
        title={ne ? "गोपनीयता नीति" : "Privacy Policy"}
        lead={
          ne
            ? "यो नीति माण्डव पञ्चाङ्गको वेबसाइट र मोबाइल एपमा लागू हुन्छ।"
            : "This policy applies to the Mandav Panchang website and the iPhone and Android apps."
        }
      />
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        <p className="text-sm text-muted">{ne ? `अद्यावधिक: ${digits("2026-12-29", true)}` : `Updated: ${updated}`}</p>
        {ne ? (
          <>
            <h2 className="mt-6 font-serif text-2xl text-indigo">हामी को हौं</h2>
            <p className="mt-2">माण्डव पञ्चाङ्गले नेपाली पात्रो, राशिफल, लगन, कुण्डली र स्थानीय ज्योतिष सेवा दिन्छ। सम्पर्क: {email}, {digits(phone, true)}।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">वेबसाइटले के राख्छ</h2>
            <p className="mt-2">भाषा र स्थानको छनोट कुकीमा रहन्छ। प्रश्न, बुकिङ, दर्ता र कुण्डली फारममा तपाईंले पठाएको नाम, जन्म विवरण र सम्पर्क विवरण सेवा दिन प्रयोग हुन्छ। यी विवरण बेचिँदैनन्।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">मोबाइल एप</h2>
            <p className="mt-2">एपले mandavpanchang.com खोल्छ। स्थान अनुमति दिए पात्रो र लगनका लागि नजिकको सूचीकृत स्थान छानिन्छ। स्थान सर्भरमा छुट्टै इतिहासका रूपमा राखिँदैन। राशिफल सूचना फोनमै तालिकाबद्ध हुन्छ। साझा बटनले तपाईंले रोजेको पृष्ठको लिंक पठाउँछ।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">तपाईंका अधिकार</h2>
            <p className="mt-2">स्थान वा सूचना अनुमति फोनको सेटिङबाट बन्द गर्न सकिन्छ। आफ्नो विवरण हेर्न वा मेटाउन {email} मा लेख्नुहोस्।</p>
          </>
        ) : (
          <>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Who we are</h2>
            <p className="mt-2">Mandav Panchang publishes the Nepali patro, rashifal, lagan, kundli, and local Jyotish services. Contact: {email}, {phone}.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">What the website keeps</h2>
            <p className="mt-2">Language and place choices are stored in cookies. If you send a question, booking, registration, or kundli form, the name, birth details, and contact details you enter are used to provide that service. Those details are not sold.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Mobile apps</h2>
            <p className="mt-2">The apps open mandavpanchang.com. If you allow location, the app chooses the nearest listed place for Patro and Lagan. Location is not kept as a separate history on the server. Rashifal reminders are scheduled on the phone. The share button sends the link of the page you chose.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Your choices</h2>
            <p className="mt-2">You can turn off location or notification permission in the phone settings. To ask about or delete details you sent, write to {email}.</p>
          </>
        )}
      </article>
    </section>
  );
}
