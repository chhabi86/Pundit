import type { Metadata } from "next";
import { PageBanner } from "@/components/PageBanner";
import { PanditBookingForm } from "@/components/PanditBookingForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/pandits/book"), title: "Book a pandit" };

export default async function PanditBookPage({ searchParams }: { searchParams: Promise<{ pandit?: string; match?: string; place?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "panditBookTitle")} lead={t(lang, "panditBookLead")} />
      </div>
      <PanditBookingForm lang={lang} placeId={params.place || place.id} initialPanditId={params.match === "1" ? "match" : params.pandit} />
    </section>
  );
}
