import type { Metadata } from "next";
import Link from "next/link";
import { JyotishCard } from "@/components/JyotishCard";
import { listApprovedJyotish, publicJyotish } from "@/lib/directory";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = {
  title: "Jyotish directory",
  description: "Browse approved Jyotish profiles and book an in-person or online consultation through BajgainJotish.",
};

export default async function JyotishDirectoryPage() {
  const lang = await getLang();
  const place = await getPlace();
  const matches = await listApprovedJyotish(place.id, "any");
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "directoryTitle")}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-muted">{t(lang, "directoryLead")}</p>
      <p className="mt-3 text-sm text-muted">
        {lang === "ne" ? `${place.cityNe}, ${place.countryNe}` : `${place.city}, ${place.country}`}
      </p>
      {matches.scope === "country" ? <p className="mt-3 text-sm text-muted">{t(lang, "countryFallback")}</p> : null}
      {matches.profiles.length === 0 ? <p className="mt-6">{t(lang, "noLocalJyotish")}</p> : null}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {matches.profiles.map((profile) => (
          <JyotishCard key={profile.id} profile={publicJyotish(profile)} lang={lang} />
        ))}
      </div>
      <p className="mt-8">
        <Link className="btn btn-ghost" href="/jyotish/join">
          {t(lang, "navJoin")}
        </Link>
      </p>
    </section>
  );
}
