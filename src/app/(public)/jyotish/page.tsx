import type { Metadata } from "next";
import { LocalDirectory } from "@/components/LocalDirectory";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/jyotish"),
  title: "Jyotish directory",
  description: "Find approved Jyotish and nearby Hindu temples, or ask MandavPanchang to match a local Jyotish.",
};

export default async function JyotishDirectoryPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "directoryTitle")} lead={t(lang, "directoryLead")} />
      <div className="mt-6">
        <LocalDirectory lang={lang} placeId={place.id} kind="jyotish" />
      </div>
    </section>
  );
}
