import Link from "next/link";
import { EkadashiYearSelect } from "@/components/EkadashiYearSelect";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { getPlace } from "@/lib/place";
import { placeLabel } from "@/lib/places";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { ekadashiForYear, ekadashiYearBounds, orderEkadashiRows, placeLocalDate } from "@/lib/jyotish/ekadashi";
import { hindiFestival } from "@/lib/jyotish/hindi-festivals";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/ekadashi");
}

function neNum(value: string | number) {
  return String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
}

export default async function EkadashiPage({ searchParams }: { searchParams: Promise<{ bsYear?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const bounds = ekadashiYearBounds(params, vedicDay(place));
  const rows = orderEkadashiRows(ekadashiForYear(place, bounds.start, bounds.end), placeLocalDate(place));
  const ne = lang !== "en";
  const hi = lang === "hi";
  const years = Array.from({ length: BS_END_YEAR - BS_START_YEAR + 1 }, (_, index) => BS_START_YEAR + index);
  const ghadi = (ghadiValue: number, pala: number) =>
    hi ? `${neNum(ghadiValue)} घड़ी ${neNum(pala)} पल` : ne ? `${neNum(ghadiValue)} घडी ${neNum(pala)} पला` : `${ghadiValue} ghadi ${pala} pala`;

  return (
    <section className="shell py-8">
      <PageBanner
        title="एकादशी"
        lead={
          hi
            ? "चुने स्थान के स्थानीय सूर्योदय से इस विक्रम संवत् की एकादशी, घड़ी-पल और पारण।"
            : ne
            ? "छानिएको स्थानको स्थानीय सूर्योदयबाट यस विक्रम संवत् का एकादशी, घडी-पला र पारण।"
            : "Ekadashi dates for the selected place, with ghadi-pala from local sunrise and the Parana window."
        }
      />
      <p className="mt-3 text-sm text-muted">
        {placeLabel(place, lang)} · {place.timeZone}
      </p>
      <EkadashiYearSelect lang={lang} year={bounds.year} years={years} />
      <div className="ekadashi-list event-list">
        {rows.map((row) => (
          <article key={`${row.day}-${row.kind}-${row.ekadashiTithi}`} className="card ekadashi-card p-4">
            <p className="text-sm font-semibold text-gold">
              {hi ? row.adLabelNe : ne ? row.adLabelNe : row.adLabelEn} · {hi ? (["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"][["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].indexOf(row.varaEn)] ?? row.varaNe) : ne ? row.varaNe : row.varaEn}
            </p>
            <h2 className="mt-1 font-serif text-2xl text-indigo">{hi ? hindiFestival(row.nameNe) : ne ? row.nameNe : row.nameEn}</h2>
            <p className="mt-1 text-sm text-muted">
              {ne ? row.bsNe : row.bsEn} · {ne ? `${row.monthNe} ${row.pakshaNe}` : `${row.monthEn} ${row.pakshaEn}`}
            </p>
            <dl className="mt-3 grid gap-2 text-sm leading-6">
              <div>
                <dt className="font-semibold">{ne ? "एकादशी" : "Ekadashi"}</dt>
                <dd>
                  {!row.ekadashiAtSunrise
                    ? hi
                      ? `एकादशी इस सूर्योदय से पहले समाप्त हुई (${neNum(row.endClock)})`
                      : ne
                      ? `एकादशी यस सूर्योदयअघि सकियो (${neNum(row.endClock)})`
                      : `Ekadashi ended before this sunrise (${row.endClock})`
                    : row.startAfterSunrise
                    ? hi
                      ? `सूर्योदय के बाद ${ghadi(row.startGhadi, row.startPala)} पर शुरू (${neNum(row.startClock)})`
                      : ne
                      ? `सूर्योदयपछि ${ghadi(row.startGhadi, row.startPala)} मा सुरु (${neNum(row.startClock)})`
                      : `Starts ${ghadi(row.startGhadi, row.startPala)} after sunrise (${row.startClock})`
                    : hi
                      ? `सूर्योदय से पहले शुरू (${neNum(row.startClock)})`
                      : ne
                      ? `सूर्योदयअघि सुरु (${neNum(row.startClock)})`
                      : `Starts before sunrise (${row.startClock})`}
                  {" · "}
                  {hi
                    ? `एकादशी ${ghadi(row.endGhadi, row.endPala)} तक (${neNum(row.endClock)})`
                    : ne
                    ? `एकादशी ${ghadi(row.endGhadi, row.endPala)} सम्म (${neNum(row.endClock)})`
                    : `Ekadashi until ${ghadi(row.endGhadi, row.endPala)} (${row.endClock})`}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">{ne ? "दशमी वेध" : "Dashami vedha"}</dt>
                <dd>
                  {row.dashamiVedha
                    ? hi
                      ? "अरुणोदय में दशमी है। वैष्णव यह दिन नहीं रखते।"
                      : ne
                      ? "अरुणोदयमा दशमी छ। वैष्णवले यो दिन छोड्छन्।"
                      : "Dashami is present at Arunodaya. Vaishnavas do not keep this day."
                    : hi
                      ? "अरुणोदय में दशमी नहीं है।"
                      : ne
                      ? "अरुणोदयमा दशमी छैन।"
                      : "Dashami does not touch Arunodaya."}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">{ne ? "पारण" : "Parana"}</dt>
                <dd>
                  {ne ? neNum(row.paranaDay) : row.paranaDay}
                  {" · "}
                  {ne ? neNum(row.paranaStartClock) : row.paranaStartClock} – {ne ? neNum(row.paranaEndClock) : row.paranaEndClock}
                  {" · "}
                  {ghadi(row.paranaStartGhadi, row.paranaStartPala)}
                  {" – "}
                  {ghadi(row.paranaEndGhadi, row.paranaEndPala)}
                  {row.paranaOnTrayodashi ? (hi ? " · त्रयोदशी पर पारण" : ne ? " · त्रयोदशीमा पारण" : " · Parana on Trayodashi") : ""}
                </dd>
              </div>
            </dl>
            {row.kshaya || row.vriddhi ? (
              <p className="mt-2 text-sm text-muted">
                {row.kshaya
                  ? hi
                    ? "एकादशी का क्षय है। ज्योतिःसार के अनुसार शुद्ध द्वादशी पर व्रत।"
                    : ne
                    ? "एकादशीको क्षय छ। ज्योतिःसारः अनुसार शुद्ध द्वादशीमा व्रत।"
                    : "Ekadashi is kshaya. Jyotih Sara keeps the vrata on the pure Dwadashi."
                  : hi
                    ? "एकादशी की वृद्धि है।"
                    : ne
                    ? "एकादशीको वृद्धि छ।"
                    : "Ekadashi is vriddhi."}
              </p>
            ) : null}
          </article>
        ))}
      </div>
      <details className="card mt-6 p-4">
        <summary className="cursor-pointer font-semibold text-indigo">{hi ? "दिन कैसे तय होता है" : ne ? "निर्णयको आधार" : "How the day is decided"}</summary>
        <p className="mt-3 leading-7">
          {hi
            ? "घड़ी और पल स्थानीय सूर्योदय से गिने जाते हैं: १ घड़ी = २४ मिनट, १ पल = २४ सेकंड। पंचांग वाली ही तिथि-समाप्ति खोज लगती है। ज्योतिःसार, मिश्रप्रकरण, श्लोक १८८–१९२: एकादशी का क्षय हो तो शुद्ध द्वादशी पर व्रत और त्रयोदशी पर पारण; दशमी वेध वाली एकादशी पूर्व पुण्य नष्ट करती है। श्लोक २००: परयुता एकादशी रखें। स्मार्त और वैष्णव का अलग नियम इस पुस्तक में पूरा नहीं है। स्मार्त स्थानीय सूर्योदय पर एकादशी वाला दिन रखते हैं। वैष्णव अरुणोदय, सूर्योदय से ४ घड़ी यानी ९६ मिनट पहले, में दशमी छुए तो अगला दिन रखते हैं। यह धर्मसिंधु और निर्णयसिंधु का सामान्य नियम है। दोनों मिलें तो एक पंक्ति, सभी के लिए; न मिलें तो स्मार्त और वैष्णव अलग-अलग।"
            : ne
            ? "घडी र पला स्थानीय सूर्योदयबाट गनिन्छ: १ घडी = २४ मिनेट, १ पला = २४ सेकेन्ड। पात्रोसँग उही तिथि-अन्त खोज प्रयोग हुन्छ। ज्योतिःसारः, मिश्रप्रकरण, श्लोक १८८–१९२: एकादशीको हानि भए शुद्ध द्वादशीमा व्रत र त्रयोदशीमा पारण; दशमीवेधयुक्त एकादशीले पूर्व पुण्य नाश गर्छ। श्लोक २००: एकादशी परयुता राख्नु। स्मार्त र वैष्णवको छुट्टै नियम यस पुस्तकमा पूरा छैन। स्मार्तले स्थानीय सूर्योदयमा एकादशी भएको दिन राख्छन्। वैष्णवले अरुणोदय (सूर्योदयभन्दा ४ घडी = ९६ मिनेट अघि) मा दशमी छोए अर्को दिन राख्छन्। यो धर्मसिन्धु र निर्णयसिन्धुको सामान्य नियम हो। दुवै मिल्दा एक पङ्क्ति सर्वेषाम्, नमिले स्मार्तानाम् र वैष्णवानाम् छुट्टाछुट्टै।"
            : "Ghadi and pala are counted from local sunrise: 1 ghadi = 24 minutes, 1 pala = 24 seconds, with the same tithi-end search as the Patro. Jyotih Sara, Mishra prakarana, verses 188–192: if Ekadashi is lost and Dwadashi is full, keep the vrata on the pure Dwadashi and break the fast on Trayodashi; an Ekadashi joined with Dashami vedha destroys earlier merit. Verse 200: keep Ekadashi joined with the following tithi. The book does not fully separate the two traditions. Smartas keep the day when Ekadashi is present at local sunrise. Vaishnavas reject a day whose Arunodaya, four ghadi (96 minutes) before local sunrise, is still touched by Dashami, and keep the next day. That split follows Dharmasindhu and Nirnaya Sindhu. When both agree there is one row, sarvesham; when they differ, smartanam and vaishnavanam are listed separately."}
        </p>
      </details>
      <p className="mt-4 text-sm">
        <Link href="/festivals">{hi ? "पर्व" : ne ? "चाडपर्व" : "Festivals"}</Link>
        {" · "}
        <Link href="/patro">{hi ? "पंचांग" : ne ? "नेपाली पात्रो" : "Nepali Patro"}</Link>
      </p>
    </section>
  );
}
