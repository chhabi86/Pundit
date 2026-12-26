import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { namaksharInNepali } from "@/lib/jyotish/constants";
import { computeDayRashifal } from "@/lib/jyotish/rashifal";
import { getPlace } from "@/lib/place";
import { DEFAULT_PLACE_ID } from "@/lib/places";
import { ensureDay, getDayWithEntries } from "@/lib/rashifal";
import { RASHIS } from "@/lib/rashis";
import { isDate } from "@/lib/validate";

export const metadata: Metadata = { title: "Rashifal archive" };

export default async function RashifalDayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isDate(date)) notFound();
  const lang = await getLang();
  const place = await getPlace();
  let record = null as Awaited<ReturnType<typeof getDayWithEntries>>;
  if (place.id === DEFAULT_PLACE_ID) {
    await ensureDay(date);
    record = await getDayWithEntries(date);
  } else {
    const computed = computeDayRashifal(date, place);
    record = {
      day: { id: "live", day: date, status: "published", source: "generated", published_at: null, panchang_json: null, sunrise_npt: null, engine: null },
      entries: computed.entries,
      panchang: computed.panchang,
    };
  }
  if (!record || record.day.status !== "published") {
    return (
      <section className="shell py-12">
        <h1 className="font-serif text-4xl text-indigo">{date}</h1>
        <p className="card mt-6 p-5">{t(lang, "rashifalMissing")}</p>
        <Link className="btn btn-ghost mt-6" href="/rashifal">
          {t(lang, "rashifalToday")}
        </Link>
      </section>
    );
  }

  return (
    <section className="shell py-12">
      <p className="text-sm font-semibold text-gold">{t(lang, "rashifalArchive")}</p>
      <h1 className="mt-2 font-serif text-5xl text-indigo">{date}</h1>
      <p className="mt-3 text-sm text-muted">
        {record.day.source === "generated" ? t(lang, "rashifalGenerated") : t(lang, "rashifalEdited")}
      </p>
      <div className="mt-8 grid gap-4">
        {record.entries.map((entry) => {
          const rashi = RASHIS.find((item) => item.id === entry.rashi);
          return (
            <article key={entry.rashi} className="card p-5">
              <h2 className="font-serif text-3xl text-indigo">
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
      <div className="card mt-8 p-5">
        <h2 className="font-serif text-2xl text-indigo">{t(lang, "methodTitle")}</h2>
        <p className="mt-2 leading-7 text-muted">{t(lang, "methodBody")}</p>
      </div>
      <div className="card mt-8 p-5">
        <h2 className="font-serif text-2xl text-indigo">{t(lang, "disclaimerTitle")}</h2>
        <p className="mt-2 leading-7 text-muted">{t(lang, "disclaimer")}</p>
      </div>
    </section>
  );
}
