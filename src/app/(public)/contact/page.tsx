import Link from "next/link";
import { ContactLink } from "@/components/ContactLink";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";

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
        <p className="font-serif text-3xl text-indigo">{lang === "ne" ? "माण्डव पञ्चाङ्ग" : "Mandav Panchang"}</p>
        <p>
          <strong>{t(lang, "phoneLabel")}:</strong> <ContactLink kind="phone" value={profile.phone} />
        </p>
        <p>
          <strong>{t(lang, "emailLabel")}:</strong> <ContactLink kind="email" value={profile.email} />
        </p>
        <p>
          <strong>{t(lang, "addressLabel")}:</strong> {lang === "ne" ? profile.address_ne : profile.address_en}
        </p>
        <p>
          <strong>{t(lang, "hours")}:</strong> {lang === "ne" ? profile.hours_ne : profile.hours_en}
        </p>
        {profile.is_sample ? <p className="mt-3 text-sm text-muted">{t(lang, "sampleNotice")}</p> : null}
      </div>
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
