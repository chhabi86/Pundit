import { PageHeader } from "@/components/PageHeader";
import { PatroCalendar } from "@/components/PatroCalendar";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { getPlace } from "@/lib/place";
import { patroDayFromParams } from "@/lib/patro-day";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/patro");
}

export default async function PatroPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; open?: string; bsYear?: string; bsMonth?: string; adYear?: string; adMonth?: string }>;
}) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const today = vedicDay(place);
  const day = patroDayFromParams(params, today);

  return (
    <>
    <div className="shell pt-8">
      <PageHeader title={t(lang, "navPatro")} />
    </div>
    <PatroCalendar
      lang={lang}
      place={place}
      day={day}
      today={today}
      detailsOpen={params.open === "1"}
      basePath="/patro"
      collapsible
    />
    </>
  );
}
