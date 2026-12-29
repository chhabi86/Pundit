import type { Metadata } from "next";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/about"), title: "About" };

export default async function AboutPage() {
  const lang = await getLang();
  const profile = await getProfile();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "aboutTitle")} lead={t(lang, "aboutLead")} />
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        <h2 className="font-serif text-3xl text-indigo">{profile.astrologer_name}</h2>
        <p className="mt-4 whitespace-pre-wrap">{lang === "ne" ? profile.about_ne : profile.about_en}</p>
        {profile.is_sample ? <p className="mt-4 text-sm text-muted">{t(lang, "sampleNotice")}</p> : null}
      </article>
    </section>
  );
}
