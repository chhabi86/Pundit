import { PageBanner } from "@/components/PageBanner";
import { TempleSearch } from "@/components/TempleSearch";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/temples");
}

export default async function TemplesPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "templeTitle")} lead={t(lang, "templeLead")} />
      <div className="mt-6">
        <TempleSearch lang={lang} placeId={place.id} />
      </div>
    </section>
  );
}
