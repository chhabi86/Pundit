import { LaganFilter } from "@/components/LaganFilter";
import { LaganMonth } from "@/components/LaganMonth";
import { LaganNearby } from "@/components/LaganNearby";
import { LaganPersonalForm } from "@/components/LaganPersonalForm";
import { nearestApprovedGuide } from "@/lib/lagan-nearby";
import { parseLaganDate, parseLaganRite } from "@/lib/lagan-filter";
import { getProfile } from "@/lib/profile";
import { birthChart, birthDetailsSubmitted, readBirth, type PersonalInput } from "@/lib/jyotish/personal-sait";
import { PageBanner } from "@/components/PageBanner";
import { PatroJump } from "@/components/PatroJump";
import { getLang } from "@/lib/lang";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { adToBs } from "@/lib/jyotish/sambat";
import { nowInZone } from "@/lib/localtime";
import { getPlace } from "@/lib/place";
import { AD_TABLE_END, AD_TABLE_START, patroDayFromParams } from "@/lib/patro-day";
import { placeLabel } from "@/lib/places";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/lagan");
}

export default async function LaganPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const selectedDate = parseLaganDate(params.day);
  const rite = parseLaganRite(params.rite);
  const day = patroDayFromParams(params, vedicDay(place));
  const profile = await getProfile();
  const guide = await nearestApprovedGuide(place, lang);
  const now = nowInZone(place.timeZone);
  const bs = adToBs(day);
  const ne = lang === "ne";
  const hi = lang === "hi";
  const pasniBirth = readBirth(params, "pasni");
  const chudaBirth = readBirth(params, "chuda");
  const ownerBirth = readBirth(params, "owner");
  const brataBirth = readBirth(params, "brata");
  const brideBirth = readBirth(params, "bride");
  const groomBirth = readBirth(params, "groom");
  const pasniChart = pasniBirth ? birthChart(pasniBirth) : null;
  const chudaChart = chudaBirth ? birthChart(chudaBirth) : null;
  const ownerChart = ownerBirth ? birthChart(ownerBirth) : null;
  const brataChart = brataBirth ? birthChart(brataBirth) : null;
  const brideChart = brideBirth ? birthChart(brideBirth) : null;
  const groomChart = groomBirth ? birthChart(groomBirth) : null;
  const invalidPersonal = Boolean(
    (birthDetailsSubmitted(params, "pasni") && (!pasniBirth || !pasniChart)) ||
    (birthDetailsSubmitted(params, "chuda") && (!chudaBirth || !chudaChart)) ||
    (birthDetailsSubmitted(params, "owner") && (!ownerBirth || !ownerChart)) ||
    (birthDetailsSubmitted(params, "brata") && (!brataBirth || !brataChart)) ||
    (birthDetailsSubmitted(params, "bride") && (!brideBirth || !brideChart)) ||
    (birthDetailsSubmitted(params, "groom") && (!groomBirth || !groomChart)),
  );
  const personal: PersonalInput = invalidPersonal ? {} : {
    pasni: pasniBirth ? { ...pasniBirth, sex: params.pasniSex === "girl" ? "girl" : "boy" } : undefined,
    chuda: chudaBirth ? { ...chudaBirth, pregnant: params.chudaPregnant === "1", pregnancyMonth: Number(params.chudaPregMonth) || 0, eldest: params.chudaEldest === "1" } : undefined,
    griha: params.grihaDoor || params.grihaHouse || ownerBirth ? { door: (params.grihaDoor as "east" | "south" | "west" | "north" | "") || "", house: (params.grihaHouse as "new" | "old" | "") || "", owner: ownerBirth ?? undefined } : undefined,
    bratabandha: brataBirth ?? undefined,
    bibaha: brideBirth || groomBirth ? { bride: brideBirth ?? undefined, groom: groomBirth ?? undefined, brideFirst: params.brideFirst === "1", groomFirst: params.groomFirst === "1" } : undefined,
  };

  return (
    <div className="shell py-8 lagan-page">
      <PageBanner title={hi ? "लग्न और साइत" : ne ? "लगन र साइत" : "Lagan & Sait"} />
      <p className="mt-2 text-sm text-muted">{placeLabel(place, lang)} · {place.timeZone}</p>
      <div className="mt-4 lagan-filter-row">
        <LaganFilter
          lang={lang}
          rite={rite}
          selectedDate={selectedDate}
          year={lang === "en" ? Number(day.slice(0, 4)) : bs.year}
          month={lang === "en" ? Number(day.slice(5, 7)) : bs.month}
          extraQuery={new URLSearchParams(Object.entries(params).filter(([key, value]) => value && !["bsYear", "bsMonth", "adYear", "adMonth", "day", "rite"].includes(key)) as [string, string][]).toString()}
        />
        <PatroJump lang={lang} year={lang === "en" ? Number(day.slice(0, 4)) : bs.year} month={lang === "en" ? Number(day.slice(5, 7)) : bs.month} basePath="/lagan" startYear={lang === "en" ? Number(AD_TABLE_START.slice(0, 4)) : BS_START_YEAR} endYear={lang === "en" ? Number(AD_TABLE_END.slice(0, 4)) : BS_END_YEAR} extraQuery={new URLSearchParams(Object.entries(params).filter(([key, value]) => value && key !== "bsYear" && key !== "bsMonth" && key !== "adYear" && key !== "adMonth" && key !== "day") as [string, string][]).toString()} />
      </div>
      <p className="mt-4 max-w-3xl leading-7">
        {hi
          ? "ये इस महीने के मुख्य और प्रमाणित लग्न तथा साइत हैं, जो पूरी तरह मुहूर्त-भास्कर और ज्योतिःसार पर आधारित हैं। कुछ अपवादों के साथ और लग्न, साइत या अन्य तिथि चाहिए तो अपने स्थानीय ज्योतिषी या पुरोहित से परामर्श लें।"
          : ne
          ? "यस महिनाका मुख्य र प्रमाणित लगन तथा साइत हुन्, जुन पूर्ण रूपमा मुहूर्त-भास्कर र ज्योतिःसारः मा आधारित छन्। केही अपवादसहित थप लगन, साइत वा अन्य मिति चाहिएमा कृपया आफ्नो स्थानीय ज्योतिषी वा पुरोहितसँग परामर्श लिनुहोस्।"
          : "These are the main, verified lagan and sait for this month, purely based on Muhurta-Bhaskar and Jyotih Sara. If you want to explore more lagan and sait with some exceptions, or need other dates, please consult your local jyotish or priest."}
      </p>
      <div className="mt-4">
        <LaganPersonalForm key={place.id} lang={lang} year={lang === "en" ? Number(day.slice(0, 4)) : bs.year} month={lang === "en" ? Number(day.slice(5, 7)) : bs.month} day={selectedDate || undefined} rite={rite} values={params} defaultDate={now.date} defaultTime={now.time} />
      </div>
      <div className="mt-6">
        <LaganMonth lang={lang} place={place} day={day} personal={personal} invalidPersonal={invalidPersonal} rite={rite} selectedDate={selectedDate} />
      </div>
      <div className="mt-6">
        <LaganNearby lang={lang} guide={guide} phone={profile.phone} email={profile.email} />
      </div>
    </div>
  );
}
