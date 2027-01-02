import Link from "next/link";
import { headers } from "next/headers";
import { AppStoreBadge } from "@/components/AppStoreBadge";
import { isNativeAppUserAgent } from "@/lib/native-app";
import { PatroCalendar } from "@/components/PatroCalendar";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { DEFAULT_PLACE_ID } from "@/lib/places";
import { getProfile } from "@/lib/profile";
import { computeDayRashifal } from "@/lib/jyotish/rashifal";
import { vedicDay } from "@/lib/jyotish/ephemeris";
import { currentRashifalDay, ensureToday, getDayWithEntries } from "@/lib/rashifal";
import { RASHIS } from "@/lib/rashis";
import { pageMetadata } from "@/lib/seo";
import { brandName, langUrl } from "@/lib/site";
import { patroDayFromParams } from "@/lib/patro-day";

export function generateMetadata() {
  return pageMetadata("/");
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ day?: string; open?: string; bsYear?: string; bsMonth?: string }> }) {
  const lang = await getLang();
  const inNativeApp = isNativeAppUserAgent((await headers()).get("user-agent"));
  const profile = await getProfile();
  const place = await getPlace();
  const params = await searchParams;
  const today = currentRashifalDay(place);
  const patroDay = patroDayFromParams(params, vedicDay(place));
  const hindiBodies = new Map(
    lang === "hi" ? computeDayRashifal(today, place).entries.map((entry) => [entry.rashi, entry.body_hi]) : [],
  );
  let rashifal = null as Awaited<ReturnType<typeof getDayWithEntries>>;
  if (place.id === DEFAULT_PLACE_ID) {
    await ensureToday();
    rashifal = await getDayWithEntries(today);
  } else {
    const computed = computeDayRashifal(today, place);
    rashifal = {
      day: { id: "live", day: today, status: "published", source: "generated", published_at: null, panchang_json: null, sunrise_npt: null, engine: null },
      entries: computed.entries,
      panchang: computed.panchang,
    };
  }
  const published = rashifal?.day.status === "published";

  const canonical = langUrl("/", lang);
  return (
    <>
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="en" href={langUrl("/", "en")} />
      <link rel="alternate" hrefLang="ne" href={langUrl("/", "ne")} />
      <link rel="alternate" hrefLang="hi" href={langUrl("/", "hi")} />
      <link rel="alternate" hrefLang="x-default" href={langUrl("/", "en")} />
      <meta property="og:url" content={canonical} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: brandName(lang),
            description:
              lang === "hi"
                ? "ज्योतिष, पंडित और पुरोहित, मंदिर, पंचांग और दैनिक राशिफल"
                : lang === "ne"
                ? "ज्योतिष, पण्डित-पुरोहित, मन्दिर, पात्रो र दैनिक राशिफल"
                : "Jyotish, pandits and purohits, temples, patro and daily rashifal",
            email: profile.email,
            telephone: profile.phone.replace(/[^\d+]/g, ""),
            address: {
              "@type": "PostalAddress",
              streetAddress: "112 Princess St",
              addressLocality: "Etna",
              addressRegion: "Ohio",
              postalCode: "43062",
              addressCountry: "US",
            },
          }),
        }}
      />
      <section className="home-hero">
        <div className="shell py-12 md:py-16">
          <div className="max-w-3xl">
            <p className="hero-kicker">{t(lang, "heroKicker")}</p>
            <h1>{t(lang, "heroTitle")}</h1>
            <p className="hero-lead">{t(lang, "heroLead")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link className="btn btn-saffron" href="/ask">
                {t(lang, "ctaAsk")}
              </Link>
              <Link className="btn btn-gold" href="/book">
                {t(lang, "ctaBook")}
              </Link>
              <Link className="btn btn-hero" href="/rashifal">
                {t(lang, "ctaRashifal")}
              </Link>
              <Link className="btn btn-hero" href="/pandits">
                {t(lang, "navPandits")}
              </Link>
              <Link className="btn btn-hero" href="/temples">
                {t(lang, "navTemples")}
              </Link>
            </div>
            {inNativeApp ? null : <AppStoreBadge label={t(lang, "getTheApp")} alt={t(lang, "appStoreBadgeAlt")} />}
          </div>
        </div>
      </section>

      <div className="shell grid items-start gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          <section className="py-2">
            <h2 className="font-serif text-4xl text-indigo">{t(lang, "homeServicesTitle")}</h2>
            <p className="mt-2 max-w-2xl text-muted">{t(lang, "homeServicesLead")}</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["serviceReading", "serviceReadingText"],
                ["serviceKundli", "serviceKundliText"],
                ["serviceMatch", "serviceMatchText"],
                ["serviceAsk", "serviceAskText"],
              ].map(([title, text]) => (
                <article key={title} className="card p-5">
                  <h3 className="font-serif text-2xl text-indigo">{t(lang, title as "serviceReading")}</h3>
                  <p className="mt-2 leading-7 text-muted">{t(lang, text as "serviceReadingText")}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="py-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-4xl text-indigo">{t(lang, "homeRashifalTitle")}</h2>
                <p className="mt-2 text-muted">{t(lang, "homeRashifalLead")}</p>
              </div>
              <Link href="/rashifal" className="btn btn-ghost">
                {t(lang, "viewAllRashis")}
              </Link>
            </div>
            {published && rashifal ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {rashifal.entries.slice(0, 6).map((entry) => {
                  const rashi = RASHIS.find((item) => item.id === entry.rashi);
                  return (
                    <article key={entry.rashi} className="card p-4">
                      <h3 className="font-semibold text-indigo">
                        {rashi?.symbol} {rashi?.roman} · {rashi?.en}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">
                        {lang === "hi" ? (hindiBodies.get(entry.rashi) ?? entry.body_ne) : lang === "ne" ? entry.body_ne : entry.body_en}
                      </p>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="card mt-6 p-5">{t(lang, "rashifalPending")}</p>
            )}
          </section>
        </div>

        <aside className="min-w-0">
          <PatroCalendar lang={lang} place={place} day={patroDay} today={today} detailsOpen={params.open === "1"} sidebar />
        </aside>
      </div>
    </>
  );
}
