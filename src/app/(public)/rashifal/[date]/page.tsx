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
import { colourNamedInBody, luckyColour } from "@/lib/jyotish/rashifal";
import { RASHIS } from "@/lib/rashis";

const ELEMENT: Record<string, string> = {
  mesh: "fire", singh: "fire", dhanu: "fire",
  vrishabh: "earth", kanya: "earth", makar: "earth",
  mithun: "air", tula: "air", kumbh: "air",
  kark: "water", vrishchik: "water", meen: "water",
};
const SWATCH: Record<string, string> = {
  red: "#b91c1c", white: "#f8fafc", green: "#15803d", silver: "#94a3b8", saffron: "#d96b16",
  cream: "#f3e0b5", pink: "#db2777", maroon: "#9b1c31", yellow: "#eab308", blue: "#1d4ed8",
  grey: "#6b7280", gold: "#c9972c",
};
import { neDigits } from "@/lib/jyotish/sambat";
import { formatGregorian } from "@/lib/patro-day";
import { brandName, pageMetadata } from "@/lib/seo";
import { isDate } from "@/lib/validate";

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }): Promise<Metadata> {
  const { date } = await params;
  const lang = await getLang();
  const brand = brandName(lang);
  const title = lang === "hi"
    ? `${date.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])} का राशिफल – ${brand}`
    : lang === "ne" ? `${date.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])} को राशिफल – ${brand}` : `Rashifal for ${date} – ${brand}`;
  const description = lang === "hi"
    ? `${brand} में ${date} का दैनिक राशिफल।`
    : lang === "ne"
    ? `${brand} मा ${date} को दैनिक राशिफल।`
    : `${brand} daily rashifal for ${date}.`;
  return pageMetadata(`/rashifal/${date}`, { title, description });
}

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
  const hindiByRashi = new Map(
    lang === "hi" ? computeDayRashifal(date, place).entries.map((entry) => [entry.rashi, entry.body_hi]) : [],
  );
  if (!record || record.day.status !== "published") {
    return (
      <section className="shell py-12">
        <h1 className="font-serif text-4xl text-indigo">{lang === "en" ? formatGregorian(date) : neDigits(date)}</h1>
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
      <h1 className="mt-2 font-serif text-5xl text-indigo">{lang === "en" ? formatGregorian(date) : neDigits(date)}</h1>
      <p className="mt-3 text-sm text-muted">
        {record.day.source === "generated" ? t(lang, "rashifalGenerated") : t(lang, "rashifalEdited")}
      </p>
      <div className="mt-8 grid gap-4">
        {record.entries.map((entry) => {
          const rashi = RASHIS.find((item) => item.id === entry.rashi);
          const shown = lang === "hi" ? (hindiByRashi.get(entry.rashi) ?? entry.body_ne) : lang === "ne" ? entry.body_ne : entry.body_en;
          const color = colourNamedInBody(shown) ?? luckyColour(date, RASHIS.findIndex((item) => item.id === entry.rashi));
          return (
            <article key={entry.rashi} className={`card rashi-card rashi-${ELEMENT[entry.rashi] ?? "fire"} p-5`}>
              <h2 className="font-serif text-3xl text-indigo">
                <span className="rashi-symbol" aria-hidden="true">{rashi?.symbol}</span>
                {rashi?.roman} · {rashi?.ne} · {rashi?.en}
              </h2>
              {record.day.source === "generated" ? (
                <p className="lucky-pill">
                  <span className="lucky-swatch" style={{ background: SWATCH[color.en] ?? "#c9972c" }} />
                  {lang === "hi" ? `शुभ रंग ${color.hi}` : lang === "ne" ? `शुभ रङ ${color.ne}` : `Lucky colour ${color.en}`}
                </p>
              ) : null}
              {entry.namakshar ? (
                <p className="mt-2 text-sm text-muted">
                  {t(lang, "namakshar")}: {lang === "en" ? entry.namakshar : namaksharInNepali(entry.namakshar)}
                </p>
              ) : null}
              <p className="mt-3 leading-8">{lang === "hi" ? (hindiByRashi.get(entry.rashi) ?? entry.body_ne) : lang === "ne" ? entry.body_ne : entry.body_en}</p>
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
    </section>
  );
}
