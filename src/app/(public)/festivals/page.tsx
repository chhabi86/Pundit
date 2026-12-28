import type { Metadata } from "next";
import { FestivalBoard } from "@/components/FestivalBoard";
import { FestivalYearSelect } from "@/components/FestivalYearSelect";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { getPlace } from "@/lib/place";
import { placeLabel } from "@/lib/places";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { AD_TABLE_END, AD_TABLE_START } from "@/lib/patro-day";
import {
  featuredFestivals,
  festivalDateLabel,
  festivalMonthLabel,
  festivalYearBounds,
  festivalsForYear,
} from "@/lib/jyotish/major-festivals";
import { adToBs } from "@/lib/jyotish/sambat";
import { festivalTiming } from "@/lib/jyotish/festival-timings";

export const metadata: Metadata = { title: "Festivals" };

export default async function FestivalsPage({
  searchParams,
}: {
  searchParams: Promise<{ bsYear?: string; adYear?: string }>;
}) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const today = vedicDay(place);
  const bounds = festivalYearBounds(lang, params, today);
  const rows = festivalsForYear(place, bounds.start, bounds.end).map((row) => ({
    ...row,
    dateLabel: festivalDateLabel(row.day, lang),
    monthLabel: festivalMonthLabel(row.day, lang),
    monthId: lang === "ne" ? `${adToBs(row.day).year}-${adToBs(row.day).month}` : row.day.slice(0, 7),
    timing: festivalTiming(place, row, lang),
  }));
  const featured = featuredFestivals(rows, today).map((row) => rows.find((item) => item.id === row.id && item.day === row.day)!);
  const ne = lang === "ne";
  const years = ne
    ? Array.from({ length: BS_END_YEAR - BS_START_YEAR + 1 }, (_, index) => BS_START_YEAR + index)
    : Array.from({ length: Number(AD_TABLE_END.slice(0, 4)) - Number(AD_TABLE_START.slice(0, 4)) + 1 }, (_, index) => Number(AD_TABLE_START.slice(0, 4)) + index);

  return (
    <section className="shell py-8">
      <PageBanner
        title={ne ? "चाडपर्व" : "Festivals"}
        lead={
          ne
            ? "छानिएको स्थानको स्थानीय सूर्योदय, निशीथ, प्रदोष र संक्रान्तिअनुसार यस वर्षका चाडपर्व।"
            : "Festivals for the selected place, using local sunrise, midnight, evening, and solar ingress."
        }
      />
      <FestivalYearSelect lang={lang} year={bounds.year} years={years} />
      <FestivalBoard
        key={`${lang}-${bounds.year}`}
        lang={lang}
        rows={rows}
        featured={featured}
        placeLabel={placeLabel(place, lang)}
        yearLabel={ne ? String(bounds.year).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : String(bounds.year)}
      />
    </section>
  );
}
