import type { Metadata } from "next";
import { KundliForm } from "@/components/KundliForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = { title: "Kundli" };

export default async function KundliPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "kundliTitle")} lead={t(lang, "kundliLead")} />
      <div className="mt-8">
        <KundliForm lang={lang} placeId={place.id} />
      </div>
    </section>
  );
}
