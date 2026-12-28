import type { Metadata } from "next";
import { KundliForm } from "@/components/KundliForm";
import { PageBanner } from "@/components/PageBanner";
import { birthPlaceFromId } from "@/lib/birth-place";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { computeKundli } from "@/lib/jyotish/chart";

export const metadata: Metadata = { title: "Kundli" };

const SAMPLE_DATE = "1994-04-14";
const SAMPLE_TIME = "06:30";

export default async function KundliPage() {
  const lang = await getLang();
  const place = await getPlace();
  const sampleBirth = birthPlaceFromId("np-bagmati", SAMPLE_DATE, SAMPLE_TIME);
  const sampleChina = sampleBirth
    ? computeKundli({
        date: SAMPLE_DATE,
        time: SAMPLE_TIME,
        latitude: sampleBirth.latitude,
        longitude: sampleBirth.longitude,
        utcOffsetMinutes: sampleBirth.utcOffsetMinutes,
        place: sampleBirth.place,
      }).china
    : null;
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "kundliTitle")} lead={t(lang, "kundliLead")} />
      <div className="mt-8">
        <KundliForm lang={lang} placeId={place.id} sampleChina={sampleChina} />
      </div>
    </section>
  );
}
