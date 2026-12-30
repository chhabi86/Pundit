import { ContactLink } from "@/components/ContactLink";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { brandName } from "@/lib/site";

const ABOUT_HI =
  "माण्डव पंचांग वैदिक ज्योतिष का अभ्यास है। परामर्श जन्म कुंडली, चल रही दशा और बैठक में लाए गए प्रश्न से तैयार होता है। यहाँ कुंडली पाठ, लिखित कुंडली, गुण मिलान और बारहों राशियों का दैनिक राशिफल उपलब्ध है।";

function publicAbout(text: string) {
  return text
    .replaceAll("Chhabi Sharma", "Mandav Panchang")
    .replaceAll("छवि शर्मा", "माण्डव पञ्चाङ्ग")
    .replaceAll(" This biography is sample text and can be replaced from the admin area.", "")
    .replaceAll("This biography is sample text and can be replaced from the admin area.", "")
    .replaceAll(" यो परिचय नमूना पाठ हो र प्रशासन क्षेत्रबाट फेर्न सकिन्छ।", "")
    .replaceAll("यो परिचय नमूना पाठ हो र प्रशासन क्षेत्रबाट फेर्न सकिन्छ।", "")
    .trim();
}

export function generateMetadata() {
  return pageMetadata("/about");
}

export default async function AboutPage() {
  const lang = await getLang();
  const profile = await getProfile();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "aboutTitle")} lead={t(lang, "aboutLead")} leadMore={t(lang, "aboutLeadMore")} />
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        <h2 className="font-serif text-3xl text-indigo">{brandName(lang)}</h2>
        <p className="mt-4 whitespace-pre-wrap">{publicAbout(lang === "hi" ? ABOUT_HI : lang === "en" ? profile.about_en : profile.about_ne)}</p>
        <p className="mt-4">
          <ContactLink kind="phone" value={profile.phone} />
        </p>
        <p>
          <ContactLink kind="email" value={profile.email} />
        </p>
        <p>{lang === "en" ? profile.address_en : profile.address_ne}</p>
      </article>
    </section>
  );
}
