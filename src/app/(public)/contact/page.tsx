import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { ContactLink } from "@/components/ContactLink";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { brandName } from "@/lib/site";

export function generateMetadata() {
  return pageMetadata("/contact");
}

export default async function ContactPage() {
  const lang = await getLang();
  const profile = await getProfile();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "contactTitle")} lead={t(lang, "contactLead")} />
      <div className="card mt-8 max-w-xl p-6 leading-8">
        <p className="font-serif text-3xl text-indigo">{brandName(lang)}</p>
        <p>
          <strong>{t(lang, "phoneLabel")}:</strong> <ContactLink kind="phone" value={profile.phone} />
        </p>
        <p>
          <strong>{t(lang, "emailLabel")}:</strong> <ContactLink kind="email" value={profile.email} />
        </p>
        <p>
          <strong>{t(lang, "addressLabel")}:</strong> {lang === "en" ? profile.address_en : profile.address_ne}
        </p>
      </div>
      <ContactForm lang={lang} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="btn btn-primary" href="/ask">
          {t(lang, "ctaAsk")}
        </Link>
        <Link className="btn btn-ghost" href="/book">
          {t(lang, "ctaBook")}
        </Link>
      </div>
    </section>
  );
}
