import { MatchForm } from "@/components/MatchForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { nowInZone } from "@/lib/localtime";
import { getPlace } from "@/lib/place";
import { getPremiumViewer } from "@/lib/premium";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/matching");
}

export default async function MatchingPage() {
  const lang = await getLang();
  const place = await getPlace();
  const now = nowInZone(place.timeZone);
  const viewer = await getPremiumViewer();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "matchTitle")} lead={t(lang, "matchLead")} />
      <div className="mt-8">
        <MatchForm
          key={place.id}
          lang={lang}
          placeId={place.id}
          defaultDate={now.date}
          defaultTime={now.time}
          premium={{ gating: viewer.gating, features: viewer.features, unlocked: viewer.unlocked }}
        />
      </div>
    </section>
  );
}
