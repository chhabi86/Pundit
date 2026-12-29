import type { Metadata } from "next";
import { PatroCalendar } from "@/components/PatroCalendar";
import { getLang } from "@/lib/lang";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { getPlace } from "@/lib/place";
import { patroDayFromParams } from "@/lib/patro-day";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/patro"), title: "Nepali Patro" };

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
    <PatroCalendar
      lang={lang}
      place={place}
      day={day}
      today={today}
      detailsOpen={params.open === "1"}
      basePath="/patro"
      collapsible
    />
  );
}
