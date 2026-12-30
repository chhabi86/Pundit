import { LocalDirectory } from "@/components/LocalDirectory";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/jyotish");
}

export default async function JyotishDirectoryPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const view = (await searchParams).view === "map" ? "map" : "list";
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "directoryTitle")} lead={t(lang, "directoryLead")} />
      <div className="mt-6">
        <LocalDirectory lang={lang} placeId={place.id} kind="jyotish" initialView={view} />
      </div>
    </section>
  );
}
