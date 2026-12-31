import { KundliForm } from "@/components/KundliForm";
import { PageBanner } from "@/components/PageBanner";
import { birthPlaceFromId } from "@/lib/birth-place";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { nowInZone } from "@/lib/localtime";
import { getPlace } from "@/lib/place";
import { computeKundli } from "@/lib/jyotish/chart";
import { getPremiumViewer } from "@/lib/premium";
import { showPremiumPrintSignature } from "@/lib/premium-signature";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export function generateMetadata() {
  return pageMetadata("/kundli");
}

const SAMPLE_DATE = "1994-04-14";
const SAMPLE_TIME = "06:30";
let sampleChinaCache: ReturnType<typeof computeKundli>["china"] | null | undefined;

function sampleChina() {
  if (sampleChinaCache !== undefined) return sampleChinaCache;
  const sampleBirth = birthPlaceFromId("np-bagmati", SAMPLE_DATE, SAMPLE_TIME);
  sampleChinaCache = sampleBirth
    ? computeKundli({
        date: SAMPLE_DATE,
        time: SAMPLE_TIME,
        latitude: sampleBirth.latitude,
        longitude: sampleBirth.longitude,
        utcOffsetMinutes: sampleBirth.utcOffsetMinutes,
        place: sampleBirth.place,
      }).china
    : null;
  return sampleChinaCache;
}

export default async function KundliPage() {
  const lang = await getLang();
  const place = await getPlace();
  const now = nowInZone(place.timeZone);
  const sample = sampleChina();
  const viewer = await getPremiumViewer();
  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "kundliTitle")} lead={t(lang, "kundliLead")} />
      <Link className="btn btn-ghost mt-4" href="/chat">
        {lang === "ne" ? "कुण्डली सहायकसँग कुरा गर्नुहोस्" : lang === "hi" ? "कुंडली सहायक से बात करें" : "Chat with the kundli assistant"}
      </Link>
      <div className="mt-8">
        <KundliForm
          key={place.id}
          lang={lang}
          placeId={place.id}
          sampleChina={sample}
          defaultDate={now.date}
          defaultTime={now.time}
          premium={{
            gating: viewer.gating,
            features: viewer.features,
            unlocked: viewer.unlocked,
            signedPrint: showPremiumPrintSignature(viewer),
          }}
        />
      </div>
    </section>
  );
}
