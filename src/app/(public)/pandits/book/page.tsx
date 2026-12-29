import { PageBanner } from "@/components/PageBanner";
import { PanditBookingForm } from "@/components/PanditBookingForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { nowInZone } from "@/lib/localtime";
import { getPlace } from "@/lib/place";
import { placeById } from "@/lib/places";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/pandits/book");
}

export default async function PanditBookPage({ searchParams }: { searchParams: Promise<{ pandit?: string; match?: string; place?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const now = nowInZone(placeById(params.place || place.id).timeZone);
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "panditBookTitle")} lead={t(lang, "panditBookLead")} />
      </div>
      <PanditBookingForm key={params.place || place.id} lang={lang} placeId={params.place || place.id} initialPanditId={params.match === "1" ? "match" : params.pandit} defaultDate={now.date} />
    </section>
  );
}
