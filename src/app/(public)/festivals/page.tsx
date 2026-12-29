import Link from "next/link";
import { FestivalBoard } from "@/components/FestivalBoard";
import { FestivalYearSelect } from "@/components/FestivalYearSelect";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { getPlace } from "@/lib/place";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { placeLabel } from "@/lib/places";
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
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/festivals");
}

export default async function FestivalsPage({
  searchParams,
}: {
  searchParams: Promise<{ bsYear?: string; adYear?: string }>;
}) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const bounds = festivalYearBounds(lang, params, vedicDay(place));
  const rows = festivalsForYear(place, bounds.start, bounds.end).map((row) => ({
    ...row,
    dateLabel: festivalDateLabel(row.day, lang),
    monthLabel: festivalMonthLabel(row.day, lang),
    monthId: lang === "en" ? row.day.slice(0, 7) : `${adToBs(row.day).year}-${adToBs(row.day).month}`,
    timing: festivalTiming(place, row, lang),
  }));
  const featured = featuredFestivals(rows);
  const ne = lang !== "en";
  const hi = lang === "hi";
  const years = ne
    ? Array.from({ length: BS_END_YEAR - BS_START_YEAR + 1 }, (_, index) => BS_START_YEAR + index)
    : Array.from({ length: Number(AD_TABLE_END.slice(0, 4)) - Number(AD_TABLE_START.slice(0, 4)) + 1 }, (_, index) => Number(AD_TABLE_START.slice(0, 4)) + index);

  return (
    <section className="shell py-8">
      <PageBanner
        title={hi ? "पर्व" : ne ? "चाडपर्व" : "Festivals"}
        lead={
          hi
            ? "चुने स्थान के स्थानीय सूर्योदय, निशीथ, प्रदोष और संक्रांति के अनुसार इस वर्ष के पर्व।"
            : ne
            ? "छानिएको स्थानको स्थानीय सूर्योदय, निशीथ, प्रदोष र संक्रान्तिअनुसार यस वर्षका चाडपर्व।"
            : "Festivals for the selected place, using local sunrise, midnight, evening, and solar ingress."
        }
      />
      <p className="mt-3">
        <Link href="/ekadashi">{hi ? "इस वर्ष की एकादशी" : ne ? "यस वर्षका एकादशी" : "Ekadashi dates this year"}</Link>
      </p>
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
