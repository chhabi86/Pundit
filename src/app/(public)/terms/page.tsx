import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/terms");
}

export default async function TermsPage() {
  const lang = await getLang();
  const hi = lang === "hi";
  const ne = lang === "ne";
  return (
    <section className="shell py-12">
      <PageBanner
        title={hi ? "उपयोग की शर्तें" : ne ? "प्रयोगका सर्त" : "Terms of Use"}
        lead={hi ? "ये शर्तें माण्डव पंचांग वेबसाइट और मोबाइल ऐप पर लागू होती हैं।" : ne ? "यी सर्त माण्डव पञ्चाङ्गको वेबसाइट र मोबाइल एपमा लागू हुन्छन्।" : "These terms apply to the Mandav Panchang website and mobile apps."}
      />
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        {hi ? (
          <>
            <p>माण्डव पंचांग पंचांग, राशिफल, कुंडली और स्थानीय ज्योतिष सूची देता है। एआई उत्तर ज्योतिष पाठन हैं, चिकित्सा, कानूनी या वित्तीय सलाह नहीं।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">आपत्तिजनक सामग्री पर शून्य सहनशीलता</h2>
            <p className="mt-2">आपत्तिजनक सामग्री या अपमानजनक उपयोगकर्ताओं के लिए कोई सहनशीलता नहीं है। ऐसी सामग्री हटाई जाती है और संबंधित खाता या सूची बंद की जाती है।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">रिपोर्ट</h2>
            <p className="mt-2">प्रोफ़ाइल, सूची, चित्र, मंदिर पूजा या चैट उत्तर पर रिपोर्ट करें। रिपोर्ट २४ घंटे के भीतर समीक्षा की जाती है। इस डिवाइस पर किसी प्रदाता को ब्लॉक करके उसकी सूची छिपाई जा सकती है।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">खाता</h2>
            <p className="mt-2">कुंडली चैट में साइन इन के बाद खाता मेटाया जा सकता है। प्रदाता अपने डैशबोर्ड से लॉगिन हटाकर सूची अप्रकाशित कर सकते हैं।</p>
          </>
        ) : ne ? (
          <>
            <p>माण्डव पञ्चाङ्गले पात्रो, राशिफल, कुण्डली र स्थानीय ज्योतिष सूची दिन्छ। एआई जवाफ ज्योतिष पाठन हुन्, चिकित्सा, कानुनी वा वित्तीय सल्लाह होइनन्।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">आपत्तिको विषयवस्तुमा शून्य सहनशीलता</h2>
            <p className="mt-2">आपत्तिको विषयवस्तु वा अपमानजनक प्रयोगकर्ताप्रति कुनै सहनशीलता छैन। त्यस्तो सामग्री हटाइन्छ र सम्बन्धित खाता वा सूची बन्द गरिन्छ।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">उजुरी</h2>
            <p className="mt-2">प्रोफाइल, सूची, तस्बिर, मन्दिर पूजा वा कुराकानीको जवाफमा उजुरी गर्न सकिन्छ। उजुरी २४ घण्टाभित्र समीक्षा गरिन्छ। यस यन्त्रमा प्रदायक ब्लक गरेर उनको सूची लुकाउन सकिन्छ।</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">खाता</h2>
            <p className="mt-2">कुण्डली कुराकानीमा प्रवेश गरेपछि खाता मेटाउन सकिन्छ। प्रदायकले आफ्नो ड्यासबोर्डबाट प्रवेश हटाएर सूची अप्रकाशित गर्न सक्छन्।</p>
          </>
        ) : (
          <>
            <p>Mandav Panchang publishes the patro, rashifal, kundli, and local Jyotish listings. AI answers are jyotish readings, not medical, legal, or financial advice.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Zero tolerance</h2>
            <p className="mt-2">There is zero tolerance for objectionable content or abusive users. That content is removed and the related account or listing is ejected.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Reports</h2>
            <p className="mt-2">Use Report on a profile, offering, image, temple puja, or chat answer. Reports are reviewed within 24 hours. You can also block a provider on this device to hide that listing.</p>
            <h2 className="mt-6 font-serif text-2xl text-indigo">Accounts</h2>
            <p className="mt-2">After kundali chat sign-in, Delete my account removes the chat account. A signed-in provider can delete provider login and unpublish the listing from the dashboard.</p>
          </>
        )}
      </article>
    </section>
  );
}
