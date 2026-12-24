import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { ensureRecentDays, getDayWithEntries, getSettings, listPublishedDays, todayInZone } from "@/lib/rashifal";
import { RASHIS } from "@/lib/rashis";

export const metadata: Metadata = { title: "Daily rashifal" };

export default async function RashifalPage() {
  const lang = await getLang();
  await ensureRecentDays();
  const settings = await getSettings();
  const today = todayInZone(settings.timezone);
  const record = await getDayWithEntries(today);
  const archive = (await listPublishedDays(21)).filter((item) => item.day !== today);
  const published = record?.day.status === "published";

  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "rashifalTitle")}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{t(lang, "rashifalLead")}</p>
      <p className="mt-3 text-sm text-muted">
        {today} · {published ? (record?.day.source === "generated" ? t(lang, "rashifalGenerated") : t(lang, "rashifalEdited")) : t(lang, "rashifalPending")}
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
                <p className="mt-3 leading-8">{lang === "ne" ? entry.body_ne : entry.body_en}</p>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="card mt-8 p-5">{t(lang, "rashifalPending")}</p>
      )}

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
