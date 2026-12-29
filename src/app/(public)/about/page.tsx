import { ContactLink } from "@/components/ContactLink";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";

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
        <h2 className="font-serif text-3xl text-indigo">{profile.astrologer_name}</h2>
        <p className="mt-4 whitespace-pre-wrap">{lang === "ne" ? profile.about_ne : profile.about_en}</p>
        <p className="mt-4">
          <ContactLink kind="phone" value={profile.phone} />
        </p>
        <p>
          <ContactLink kind="email" value={profile.email} />
        </p>
        <p>{lang === "ne" ? profile.address_ne : profile.address_en}</p>
        {profile.is_sample ? <p className="mt-4 text-sm text-muted">{t(lang, "sampleNotice")}</p> : null}
      </article>
    </section>
  );
}
