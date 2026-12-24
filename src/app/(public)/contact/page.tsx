import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const lang = await getLang();
  const profile = await getProfile();
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "contactTitle")}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{t(lang, "contactLead")}</p>
      <div className="card mt-8 max-w-xl p-6 leading-8">
        <p className="font-serif text-3xl text-indigo">{profile.astrologer_name}</p>
        <p>
          <strong>{t(lang, "phoneLabel")}:</strong> {profile.phone || "—"}
        </p>
        <p>
          <strong>{t(lang, "emailLabel")}:</strong> {profile.email || "—"}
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
