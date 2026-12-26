import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { computeDayRashifal } from "@/lib/jyotish/rashifal";
import { getPlace } from "@/lib/place";
import { DEFAULT_PLACE_ID, placeLabel } from "@/lib/places";
import { currentRashifalDay, ensureRecentDays, getDayWithEntries, listPublishedDays } from "@/lib/rashifal";
import { namaksharInNepali } from "@/lib/jyotish/constants";
import { RASHIS } from "@/lib/rashis";

export const metadata: Metadata = { title: "Daily rashifal" };

export default async function RashifalPage() {
  const lang = await getLang();
  const place = await getPlace();
  const today = currentRashifalDay(place);
  let record = null as Awaited<ReturnType<typeof getDayWithEntries>>;
  if (place.id === DEFAULT_PLACE_ID) {
    await ensureRecentDays();
    record = await getDayWithEntries(today);
  } else {
    const computed = computeDayRashifal(today, place);
    record = {
      day: { id: "live", day: today, status: "published", source: "generated", published_at: null, panchang_json: null, sunrise_npt: null, engine: null },
      entries: computed.entries,
      panchang: computed.panchang,
    };
  }
  const archive = place.id === DEFAULT_PLACE_ID ? (await listPublishedDays(21)).filter((item) => item.day < today) : [];
  const published = record?.day.status === "published";

  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "rashifalTitle")}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{t(lang, "rashifalLead")}</p>
      <p className="mt-3 text-sm text-muted">
        {today} · {placeLabel(place, lang)} · {published ? (record?.day.source === "generated" ? t(lang, "rashifalGenerated") : t(lang, "rashifalEdited")) : t(lang, "rashifalPending")}
      </p>
      <p className="mt-1 text-sm text-muted">
        {t(lang, "rashifalRollover")} · {place.timeZone}
      </p>

      {published && record ? (
        <div className="mt-8 grid gap-4">
          {record.entries.map((entry) => {
            const rashi = RASHIS.find((item) => item.id === entry.rashi);
            return (
              <article key={entry.rashi} className="card p-5" id={entry.rashi}>
                <h2 className="font-serif text-3xl text-indigo">
                  <span aria-hidden="true">{rashi?.symbol} </span>
                  {rashi?.roman} · {rashi?.ne} · {rashi?.en}
                </h2>
                {entry.namakshar ? (
                  <p className="mt-2 text-sm text-muted">
                    {t(lang, "namakshar")}: {lang === "ne" ? namaksharInNepali(entry.namakshar) : entry.namakshar}
                  </p>
                ) : null}
                {(lang === "ne" ? entry.influence_ne : entry.influence_en) ? (
                  <p className="mt-2 text-sm font-semibold text-indigo">{lang === "ne" ? entry.influence_ne : entry.influence_en}</p>
                ) : null}
                <p className="mt-3 whitespace-pre-line leading-8">{lang === "ne" ? entry.body_ne : entry.body_en}</p>
                {(lang === "ne" ? entry.basis_ne : entry.basis_en) ? (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-semibold text-indigo">{t(lang, "basisTitle")}</summary>
                    <p className="mt-2 text-sm leading-6 text-muted">{lang === "ne" ? entry.basis_ne : entry.basis_en}</p>
                  </details>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="card mt-8 p-5">{t(lang, "rashifalPending")}</p>
      )}

      <div className="card mt-8 p-5">
        <h2 className="font-serif text-2xl text-indigo">{t(lang, "methodTitle")}</h2>
        <p className="mt-2 leading-7 text-muted">{t(lang, "methodBody")}</p>
      </div>

      <div className="card mt-8 p-5">
        <h2 className="font-serif text-2xl text-indigo">{t(lang, "disclaimerTitle")}</h2>
        <p className="mt-2 leading-7 text-muted">{t(lang, "disclaimer")}</p>
      </div>

      <div className="mt-10">
        <h2 className="font-serif text-3xl text-indigo">{t(lang, "rashifalArchive")}</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {archive.map((item) => (
            <li key={item.day}>
              <Link className="card block p-4 no-underline" href={`/rashifal/${item.day}`}>
                <span className="font-semibold text-indigo">{item.day}</span>
                <span className="mt-1 block text-sm text-muted">{t(lang, "readDay")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
