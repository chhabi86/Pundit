import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getDayWithEntries } from "@/lib/rashifal";
import { RASHIS } from "@/lib/rashis";
import { isDate } from "@/lib/validate";

export const metadata: Metadata = { title: "Rashifal archive" };

export default async function RashifalDayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isDate(date)) notFound();
  const lang = await getLang();
  const record = await getDayWithEntries(date);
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
              <p className="mt-3 leading-8">{lang === "ne" ? entry.body_ne : entry.body_en}</p>
            </article>
          );
        })}
      </div>
      <div className="card mt-8 p-5">
        <h2 className="font-serif text-2xl text-indigo">{t(lang, "disclaimerTitle")}</h2>
        <p className="mt-2 leading-7 text-muted">{t(lang, "disclaimer")}</p>
      </div>
    </section>
  );
}
