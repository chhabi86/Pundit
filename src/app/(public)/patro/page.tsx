import type { Metadata } from "next";
import { PatroCalendar } from "@/components/PatroCalendar";
import { getLang } from "@/lib/lang";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { getPlace } from "@/lib/place";
import { isDate } from "@/lib/validate";

export const metadata: Metadata = { title: "Nepali Patro" };

export default async function PatroPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; open?: string }>;
}) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const today = vedicDay(place);
  const day = params.day && isDate(params.day) ? params.day : today;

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
