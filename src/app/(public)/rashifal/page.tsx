import Link from "next/link";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { computeDayRashifal } from "@/lib/jyotish/rashifal";
import { getPlace } from "@/lib/place";
import { DEFAULT_PLACE_ID, placeLabel } from "@/lib/places";
import { addDays } from "@/lib/localtime";
import { currentRashifalDay, ensureRecentDays, getDayWithEntries, listPublishedDays } from "@/lib/rashifal";
import { namaksharInNepali } from "@/lib/jyotish/constants";
import { colourNamedInBody, luckyColour } from "@/lib/jyotish/rashifal";
import { RASHIS } from "@/lib/rashis";
import { PageBanner } from "@/components/PageBanner";
import { neDigits } from "@/lib/jyotish/sambat";
import { formatGregorian } from "@/lib/patro-day";
import { pageMetadata } from "@/lib/seo";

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

export function generateMetadata() {
  return pageMetadata("/rashifal");
}

export default async function RashifalPage() {
  const lang = await getLang();
  const place = await getPlace();
  const today = currentRashifalDay(place);
  let record = null as Awaited<ReturnType<typeof getDayWithEntries>>;
  if (place.id === DEFAULT_PLACE_ID) {
    await ensureRecentDays(8);
    record = await getDayWithEntries(today);
  } else {
    const computed = computeDayRashifal(today, place);
    record = {
      day: { id: "live", day: today, status: "published", source: "generated", published_at: null, panchang_json: null, sunrise_npt: null, engine: null },
      entries: computed.entries,
      panchang: computed.panchang,
    };
  }
  const oldestListed = addDays(today, -7);
  const archive = place.id === DEFAULT_PLACE_ID
    ? (await listPublishedDays(14)).filter((item) => item.day < today && item.day >= oldestListed)
    : [];
  const published = record?.day.status === "published";
  const hindiByRashi = new Map(
    lang === "hi" ? computeDayRashifal(today, place).entries.map((entry) => [entry.rashi, entry.body_hi]) : [],
  );

  return (
    <section className="shell py-12">
      <PageBanner title={t(lang, "rashifalTitle")} lead={t(lang, "rashifalLead")} />
      <p className="mt-3 text-sm text-muted">
        {lang === "en" ? formatGregorian(today) : neDigits(today)} · {placeLabel(place, lang)} · {published ? (record?.day.source === "generated" ? t(lang, "rashifalGenerated") : t(lang, "rashifalEdited")) : t(lang, "rashifalPending")}
      </p>
      <p className="mt-1 text-sm text-muted">
        {t(lang, "rashifalRollover")} · {place.timeZone}
      </p>

      {published && record ? (
        <div className="mt-8 grid gap-4">
          {record.entries.map((entry) => {
            const rashi = RASHIS.find((item) => item.id === entry.rashi);
            const shown = lang === "hi" ? (hindiByRashi.get(entry.rashi) ?? entry.body_ne) : lang === "ne" ? entry.body_ne : entry.body_en;
            const color = colourNamedInBody(shown) ?? luckyColour(today, RASHIS.findIndex((item) => item.id === entry.rashi));
            return (
              <article key={entry.rashi} className={`card rashi-card rashi-${ELEMENT[entry.rashi] ?? "fire"} p-5`} id={entry.rashi}>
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
      ) : (
        <p className="card mt-8 p-5">{t(lang, "rashifalPending")}</p>
      )}

      <div className="mt-10">
        <h2 className="font-serif text-3xl text-indigo">{t(lang, "rashifalArchive")}</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {archive.map((item) => (
            <li key={item.day}>
              <Link className="card block p-4 no-underline" href={`/rashifal/${item.day}`}>
                <span className="font-semibold text-indigo">{lang === "en" ? formatGregorian(item.day) : neDigits(item.day)}</span>
                <span className="mt-1 block text-sm text-muted">{t(lang, "readDay")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
