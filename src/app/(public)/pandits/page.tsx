import type { Metadata } from "next";
import Link from "next/link";
import { PanditCard } from "@/components/PanditCard";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { listApprovedPandits, publicPandit } from "@/lib/pandits";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = {
  title: "Pandits",
  description: "Find a pandit near you for puja, bratabandha, wedding, griha pravesh, shraddha, and Satyanarayan puja.",
};

export default async function PanditsPage() {
  const lang = await getLang();
  const place = await getPlace();
  const matches = await listApprovedPandits(place.id, "any");
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "panditTitle")}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-muted">{t(lang, "panditLead")}</p>
      <p className="mt-3 text-sm text-muted">
        {lang === "ne" ? `${place.cityNe}, ${place.countryNe}` : `${place.city}, ${place.country}`}
      </p>
      {matches.scope === "country" ? <p className="mt-3 text-sm text-muted">{t(lang, "panditCountryFallback")}</p> : null}
      {matches.profiles.length === 0 ? <p className="mt-6">{t(lang, "noLocalPandit")}</p> : null}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {matches.profiles.map((profile) => (
          <PanditCard key={profile.id} profile={publicPandit(profile)} lang={lang} />
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn btn-primary" href="/pandits/book">
          {t(lang, "panditBookTitle")}
        </Link>
        <Link className="btn btn-ghost" href="/pandits/join">
          {t(lang, "joinPandit")}
        </Link>
      </div>
    </section>
  );
}
