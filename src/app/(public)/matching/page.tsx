import type { Metadata } from "next";
import { MatchForm } from "@/components/MatchForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/matching"), title: "Matching" };

export default async function MatchingPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "matchTitle")} lead={t(lang, "matchLead")} />
      <div className="mt-8">
        <MatchForm lang={lang} placeId={place.id} />
      </div>
    </section>
  );
}
