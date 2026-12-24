import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const lang = await getLang();
  const profile = await getProfile();
  return (
    <section className="shell py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">{SITE_NAME}</p>
      <h1 className="mt-2 font-serif text-5xl text-indigo">{t(lang, "aboutTitle")}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{t(lang, "aboutLead")}</p>
      <article className="card mt-8 max-w-3xl p-6 leading-8">
        <h2 className="font-serif text-3xl text-indigo">{profile.astrologer_name}</h2>
        <p className="mt-4 whitespace-pre-wrap">{lang === "ne" ? profile.about_ne : profile.about_en}</p>
        {profile.is_sample ? <p className="mt-4 text-sm text-muted">{t(lang, "sampleNotice")}</p> : null}
      </article>
    </section>
  );
}
