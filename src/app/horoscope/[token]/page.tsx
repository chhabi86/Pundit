import type { Metadata } from "next";
import { sql } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { brandName } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const brand = brandName(lang);
  return {
    title: { absolute: lang === "ne" ? `व्यक्तिगत राशिफल – ${brand}` : `Personal horoscope – ${brand}` },
    description: lang === "ne" ? `${brand} को निजी राशिफल पृष्ठ।` : `A private horoscope page from ${brand}.`,
    robots: { index: false, follow: false },
  };
}

export default async function HoroscopePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const lang = await getLang();
  const rows = await sql<{ name: string; horoscope_text: string | null; horoscope_shared: boolean }>(
    "select name, horoscope_text, horoscope_shared from appointments where share_token = $1",
    [token],
  );
  const row = rows[0];
  const available = Boolean(row?.horoscope_shared && row.horoscope_text);

  return (
    <main className="shell py-16">
      <p className="text-sm font-semibold text-gold">{SITE_NAME}</p>
      <h1 className="mt-2 font-serif text-4xl text-indigo">{t(lang, "horoscopeTitle")}</h1>
      {available && row ? (
        <article className="card mt-6 p-6">
          <p className="text-sm text-muted">{t(lang, "horoscopePrivate")}</p>
          <h2 className="mt-3 font-serif text-2xl text-indigo">{row.name}</h2>
          <p className="mt-4 whitespace-pre-wrap leading-8">{row.horoscope_text}</p>
        </article>
      ) : (
        <p className="card mt-6 p-6">{t(lang, "horoscopeMissing")}</p>
      )}
    </main>
  );
}
