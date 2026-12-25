import Link from "next/link";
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
import { SITE_NAME } from "@/lib/site";
import { patroDayFromParams } from "@/lib/patro-day";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ day?: string; open?: string; bsYear?: string; bsMonth?: string }> }) {
  const lang = await getLang();
  const profile = await getProfile();
  const place = await getPlace();
  const params = await searchParams;
  const today = currentRashifalDay(place);
  const patroDay = patroDayFromParams(params, vedicDay(place));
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: "BajgainJotish",
            description:
              "Find a local Jyotish or pandit, read the Nepali patro and daily rashifal, and ask a question.",
            address: {
              "@type": "PostalAddress",
              streetAddress: "112 Princess Street",
              addressLocality: "Etna",
              addressRegion: "Ohio",
              addressCountry: "US",
            },
          }),
        }}
      />
      <section className="shell grid items-center gap-10 py-12 md:grid-cols-[1.15fr_0.85fr] md:py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">{t(lang, "heroKicker")}</p>
          <h1 className="mt-3 font-serif text-5xl leading-[1.05] text-indigo md:text-6xl">{t(lang, "heroTitle")}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{t(lang, "heroLead")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/ask">
              {t(lang, "ctaAsk")}
            </Link>
            <Link className="btn btn-gold" href="/book">
              {t(lang, "ctaBook")}
            </Link>
            <Link className="btn btn-ghost" href="/rashifal">
              {t(lang, "ctaRashifal")}
            </Link>
            <Link className="btn btn-ghost" href="/pandits">
              {t(lang, "navPandits")}
            </Link>
            <Link className="btn btn-ghost" href="/temples">
              {t(lang, "navTemples")}
            </Link>
          </div>
        </div>
        <div className="card mandala relative overflow-hidden p-7">
          <p className="text-sm font-semibold text-gold">{SITE_NAME}</p>
          <h2 className="mt-2 font-serif text-3xl text-indigo">{profile.astrologer_name}</h2>
          <p className="mt-3 leading-7 text-muted">{lang === "ne" ? profile.tagline_ne : profile.tagline_en}</p>
          <dl className="mt-6 grid gap-2 text-sm">
            <div>
              <dt className="font-semibold">{t(lang, "hours")}</dt>
              <dd>{lang === "ne" ? profile.hours_ne : profile.hours_en}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t(lang, "addressLabel")}</dt>
              <dd>{lang === "ne" ? profile.address_ne : profile.address_en}</dd>
            </div>
          </dl>
          {profile.is_sample ? <p className="mt-4 text-sm text-muted">{t(lang, "sampleNotice")}</p> : null}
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
                        {lang === "ne" ? entry.body_ne : entry.body_en}
                      </p>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="card mt-6 p-5">{t(lang, "rashifalPending")}</p>
            )}
          </section>

          <section className="pb-4">
            <div className="card p-6">
              <h2 className="font-serif text-2xl text-indigo">{t(lang, "disclaimerTitle")}</h2>
              <p className="mt-2 leading-7 text-muted">{t(lang, "disclaimer")}</p>
            </div>
          </section>
        </div>

        <aside className="min-w-0">
          <PatroCalendar lang={lang} place={place} day={patroDay} today={today} detailsOpen={params.open === "1"} sidebar />
        </aside>
      </div>
    </>
  );
}
