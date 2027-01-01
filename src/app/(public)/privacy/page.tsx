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
  const hi = lang === "hi";
  const updated = digits("29 December 2026", ne || hi);
  const email = profile.email || "ask@mandavpanchang.com";
  const phone = profile.phone || "+1 214-828-7716";

  return (
    <section className="shell py-12">
      <PageBanner
        title={hi ? "गोपनीयता नीति" : ne ? "गोपनीयता नीति" : "Privacy Policy"}
        lead={
          hi
            ? "यह नीति माण्डव पंचांग की वेबसाइट और मोबाइल ऐप पर लागू होती है।"
            : ne
            ? "यो नीति माण्डव पञ्चाङ्गको वेबसाइट र मोबाइल एपमा लागू हुन्छ।"
            : "This policy applies to the Mandav Panchang website and the iPhone and Android apps."
        }
      />
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        <p className="text-sm text-muted">{hi ? `अपडेट: ${digits("2026-12-29", true)}` : ne ? `अद्यावधिक: ${digits("2026-12-29", true)}` : `Updated: ${updated}`}</p>
        {hi ? (
          <>
            <h2 className="mt-6 font-serif text-2xl text-indigo">हम कौन हैं</h2>
            <p className="mt-2">माण्डव पंचांग पंचांग, राशिफल, लग्न, कुंडली और स्थानीय ज्योतिष सेवा देता है। संपर्क: {email}, {digits(phone, true)}।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">वेबसाइट क्या रखती है</h2>
            <p className="mt-2">भाषा और स्थान की पसंद कुकी में रहती है। प्रश्न, बुकिंग, पंजीकरण या कुंडली फ़ॉर्म में भेजा नाम, जन्म विवरण और संपर्क सेवा देने के लिए उपयोग होता है। ये विवरण बेचे नहीं जाते।</p>
            <p className="mt-2">कुंडली बातचीत साइन-इन ईमेल, जन्म विवरण और संदेश आपके हटाने तक रखती है। उत्तर के लिए प्रश्न, कुंडली के तथ्य और हाल के संदेश OpenAI या Grok को भेजे जाते हैं। यदि पहली सेवा उत्तर न दे सके, तो वही विवरण दूसरी सेवा को भी भेजा जा सकता है।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">मोबाइल ऐप</h2>
            <p className="mt-2">ऐप mandavpanchang.com खोलता है। स्थान की अनुमति दें तो पंचांग और लग्न के लिए निकटतम सूचीबद्ध स्थान चुना जाता है। स्थान सर्वर पर अलग इतिहास के रूप में नहीं रखा जाता। राशिफल सूचना फ़ोन पर ही तय होती है। साझा बटन आपके चुने पृष्ठ का लिंक भेजता है।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">आपके अधिकार</h2>
            <p className="mt-2">स्थान या सूचना की अनुमति फ़ोन की सेटिंग से बंद की जा सकती है। कुंडली चैट में साइन इन के बाद खाता हटाएँ बटन से खाता मिटाया जा सकता है। प्रदाता डैशबोर्ड पर भी खाता हटाएँ उपलब्ध है। अन्य विवरण के लिए {email} पर लिखें।</p>
          </>
        ) : ne ? (
          <>
            <h2 className="mt-6 font-serif text-2xl text-indigo">हामी को हौं</h2>
            <p className="mt-2">माण्डव पञ्चाङ्गले नेपाली पात्रो, राशिफल, लगन, कुण्डली र स्थानीय ज्योतिष सेवा दिन्छ। सम्पर्क: {email}, {digits(phone, true)}।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">वेबसाइटले के राख्छ</h2>
            <p className="mt-2">भाषा र स्थानको छनोट कुकीमा रहन्छ। प्रश्न, बुकिङ, दर्ता र कुण्डली फारममा तपाईंले पठाएको नाम, जन्म विवरण र सम्पर्क विवरण सेवा दिन प्रयोग हुन्छ। यी विवरण बेचिँदैनन्।</p>
            <p className="mt-2">कुण्डली कुराकानीले प्रवेश इमेल, जन्म विवरण र सन्देश तपाईंले नमेटाएसम्म राख्छ। जवाफका लागि प्रश्न, कुण्डलीका तथ्य र हालका सन्देश OpenAI वा Grok मा पठाइन्छ। पहिलो सेवाले जवाफ दिन नसके उही विवरण अर्को सेवामा पनि पठाइन सक्छ।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">मोबाइल एप</h2>
            <p className="mt-2">एपले mandavpanchang.com खोल्छ। स्थान अनुमति दिए पात्रो र लगनका लागि नजिकको सूचीकृत स्थान छानिन्छ। स्थान सर्भरमा छुट्टै इतिहासका रूपमा राखिँदैन। राशिफल सूचना फोनमै तालिकाबद्ध हुन्छ। साझा बटनले तपाईंले रोजेको पृष्ठको लिंक पठाउँछ।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">तपाईंका अधिकार</h2>
            <p className="mt-2">स्थान वा सूचना अनुमति फोनको सेटिङबाट बन्द गर्न सकिन्छ। कुण्डली कुराकानीमा प्रवेश गरेपछि खाता मेटाउनुहोस् बटनले खाता मेटाउँछ। प्रदायक ड्यासबोर्डमा पनि खाता मेटाउनुहोस् छ। अन्य विवरणका लागि {email} मा लेख्नुहोस्।</p>
          </>
        ) : (
          <>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Who we are</h2>
            <p className="mt-2">Mandav Panchang publishes the Nepali patro, rashifal, lagan, kundli, and local Jyotish services. Contact: {email}, {phone}.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">What the website keeps</h2>
            <p className="mt-2">Language and place choices are stored in cookies. If you send a question, booking, registration, or kundli form, the name, birth details, and contact details you enter are used to provide that service. Those details are not sold.</p>
            <p className="mt-2">Kundali chat stores your sign-in email, birth details, and messages until you delete them. To write an answer, it sends your question, kundali facts, and recent messages to OpenAI or Grok. If the first service cannot answer, the same details may be sent to the other service.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Mobile apps</h2>
            <p className="mt-2">The apps open mandavpanchang.com. If you allow location, the app chooses the nearest listed place for Patro and Lagan. Location is not kept as a separate history on the server. Rashifal reminders are scheduled on the phone. The share button sends the link of the page you chose.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Your choices</h2>
            <p className="mt-2">You can turn off location or notification permission in the phone settings. After kundali chat sign-in, Delete my account removes the chat account. A signed-in provider can use Delete my account on the provider dashboard. For other details, write to {email}.</p>
          </>
        )}
      </article>
    </section>
  );
}
