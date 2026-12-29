import { ContactLink } from "@/components/ContactLink";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { brandName } from "@/lib/site";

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
      <PageBanner title={t(lang, "aboutTitle")} lead={t(lang, "aboutLead")} />
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        <h2 className="font-serif text-3xl text-indigo">{brandName(lang)}</h2>
        <p className="mt-4 whitespace-pre-wrap">{publicAbout(lang === "en" ? profile.about_en : profile.about_ne)}</p>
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
