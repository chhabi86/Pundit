import type { Metadata } from "next";
import { LaganMonth } from "@/components/LaganMonth";
import { PatroJump } from "@/components/PatroJump";
import { getLang } from "@/lib/lang";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { adToBs } from "@/lib/jyotish/sambat";
import { getPlace } from "@/lib/place";
import { patroDayFromParams } from "@/lib/patro-day";
import { placeLabel } from "@/lib/places";

export const metadata: Metadata = { title: "Lagan & Sait" };

export default async function LaganPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; bsYear?: string; bsMonth?: string }>;
}) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const day = patroDayFromParams(params, vedicDay(place));
  const bs = adToBs(day);
  const ne = lang === "ne";

  return (
    <div className="shell py-8">
      <h1 className="font-serif text-4xl text-indigo">{ne ? "लगन र साइत" : "Lagan & Sait"}</h1>
      <p className="mt-2 text-sm text-muted">{placeLabel(place, lang)}</p>
      <p className="mt-4 max-w-3xl leading-7">
        {ne
          ? "यी यस महिनाका मुख्य र प्रमाणित लगन तथा साइत हुन्। केही अपवादसहित थप लगन, साइत वा अन्य मिति चाहिएमा कृपया आफ्नो स्थानीय ज्योतिषी वा पुरोहितसँग परामर्श लिनुहोस्।"
          : "These are the main, verified lagan and sait for this month. If you want to explore more lagan and sait with some exceptions, or need other dates, please consult your local jyotish or priest."}
      </p>
      <div className="mt-4">
        <PatroJump lang={lang} year={bs.year} month={bs.month} basePath="/lagan" startYear={BS_START_YEAR} endYear={BS_END_YEAR} />
      </div>
      <div className="mt-6">
        <LaganMonth lang={lang} place={place} day={day} />
      </div>
    </div>
  );
}
