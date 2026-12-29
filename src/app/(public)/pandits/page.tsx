import { LocalDirectory } from "@/components/LocalDirectory";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/pandits");
}

export default async function PanditsPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "panditTitle")} lead={t(lang, "panditLead")} />
      <div className="mt-6">
        <LocalDirectory lang={lang} placeId={place.id} kind="pandit" />
      </div>
    </section>
  );
}
