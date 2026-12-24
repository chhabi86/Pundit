import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const lang = await getLang();
  const items = [
    ["serviceReading", "serviceReadingText"],
    ["serviceKundli", "serviceKundliText"],
    ["serviceMatch", "serviceMatchText"],
    ["serviceAsk", "serviceAskText"],
  ] as const;
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "servicesTitle")}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{t(lang, "servicesLead")}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {items.map(([title, text]) => (
          <article key={title} className="card p-6">
            <h2 className="font-serif text-3xl text-indigo">{t(lang, title)}</h2>
            <p className="mt-3 leading-7 text-muted">{t(lang, text)}</p>
          </article>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn btn-primary" href="/book">
          {t(lang, "ctaBook")}
        </Link>
        <Link className="btn btn-ghost" href="/kundli">
          {t(lang, "navKundli")}
        </Link>
        <Link className="btn btn-ghost" href="/matching">
          {t(lang, "navMatch")}
        </Link>
        <Link className="btn btn-ghost" href="/ask">
          {t(lang, "ctaAsk")}
        </Link>
        <Link className="btn btn-ghost" href="/pandits">
          {t(lang, "navPandits")}
        </Link>
        <Link className="btn btn-ghost" href="/temples">
          {t(lang, "navTemples")}
        </Link>
      </div>
    </section>
  );
}
