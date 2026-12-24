import Link from "next/link";
import { PanchangCard } from "@/components/PanchangCard";
import { t } from "@/lib/i18n";
import { panchangForDay } from "@/lib/jyotish/panchang";
import { BS_MONTHS_EN, BS_MONTHS_NE, adToBs, bsMonthLength, bsToAd } from "@/lib/jyotish/sambat";
import { weekdayIndex } from "@/lib/localtime";
import { placeLabel, type Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

const MOBILE_TITHI: Record<string, string> = {
  Trayodashi: "Trayod.",
  Chaturdashi: "Chaturd.",
};

export function PatroCalendar({
  lang,
  place,
  day,
}: {
  lang: Lang;
  place: Place;
  day: string;
}) {
  const bs = adToBs(day);
  const length = bsMonthLength(bs.year, bs.month);
  const firstAd = bsToAd(bs.year, bs.month, 1);
  const pad = weekdayIndex(firstAd);
  const selected = panchangForDay(day, place);
  const prev = bs.month === 1 ? { year: bs.year - 1, month: 12 } : { year: bs.year, month: bs.month - 1 };
  const next = bs.month === 12 ? { year: bs.year + 1, month: 1 } : { year: bs.year, month: bs.month + 1 };
  const monthName = lang === "ne" ? BS_MONTHS_NE[bs.month - 1] : BS_MONTHS_EN[bs.month - 1];

  return (
    <section className="shell py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-4xl text-indigo">{t(lang, "patroTitle")}</h2>
          <p className="mt-2 max-w-3xl text-muted">{t(lang, "patroLead")}</p>
          <p className="mt-1 text-sm text-muted">
            {placeLabel(place, lang)} · {place.timeZone}
          </p>
        </div>
        <div className="flex gap-2">
          <Link className="btn btn-ghost" href={`/?day=${bsToAd(prev.year, prev.month, 1)}`}>
            {t(lang, "prevMonth")}
          </Link>
          <Link className="btn btn-ghost" href={`/?day=${bsToAd(next.year, next.month, 1)}`}>
            {t(lang, "nextMonth")}
          </Link>
        </div>
      </div>
      <h3 className="mt-6 font-serif text-3xl text-indigo">
        {monthName} {bs.year}
      </h3>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm sm:gap-2">
        {(lang === "ne" ? ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map(
          (name) => (
            <div key={name} className="font-semibold text-indigo">
              {name}
            </div>
          ),
        )}
        {Array.from({ length: pad }).map((_, index) => (
          <div key={`pad-${index}`} />
        ))}
        {Array.from({ length }).map((_, index) => {
          const gate = index + 1;
          const ad = bsToAd(bs.year, bs.month, gate);
          const info = panchangForDay(ad, place);
          const active = ad === day;
          const tithiFull = lang === "ne" ? info.tithiNe : info.tithiEn;
          const tithi =
            lang === "ne"
              ? info.tithiNe.replace("शुक्ल ", "").replace("कृष्ण ", "")
              : info.tithiEn.replace("Shukla ", "").replace("Krishna ", "");
          const compact = MOBILE_TITHI[tithi] ?? tithi;
          return (
            <Link
              key={ad}
              href={`/?day=${ad}`}
              title={tithiFull}
              className={`rounded-xl border px-0.5 py-1 no-underline sm:p-2 ${active ? "patro-day-active border-indigo bg-indigo" : "border-line bg-card text-ink"}`}
            >
              <span className="block font-serif text-lg sm:text-xl">{gate}</span>
              <span className="block text-[0.65rem] opacity-80 sm:text-[0.7rem]">{ad.slice(8)}</span>
              <span className="mt-1 block text-[0.58rem] leading-3 sm:hidden">{compact}</span>
              <span className="mt-1 hidden text-[0.7rem] leading-4 sm:block">{lang === "ne" ? info.tithiNe : tithi}</span>
            </Link>
          );
        })}
      </div>
      <PanchangCard panchang={selected} lang={lang} placeName={placeLabel(place, lang)} />
    </section>
  );
}
