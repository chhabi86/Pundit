import type { Metadata } from "next";
import { LocalDirectory } from "@/components/LocalDirectory";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/pandits"),
  title: "Pandits",
  description: "Find approved pandits and nearby temple priest services, or ask MandavPanchang to match a local pandit.",
};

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
