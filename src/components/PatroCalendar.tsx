import Link from "next/link";
import { PanchangCard } from "@/components/PanchangCard";
import { PatroJump } from "@/components/PatroJump";
import { SunriseGrahas } from "@/components/SunriseGrahas";
import { t } from "@/lib/i18n";
import { panchangForDay } from "@/lib/jyotish/panchang";
import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { BS_MONTHS_EN, BS_MONTHS_NE, adToBs, bsMonthLength, bsToAd } from "@/lib/jyotish/sambat";
import { weekdayIndex } from "@/lib/localtime";
import { placeLabel, type Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

const SHORT_BADGE: Record<string, string> = {
  Pratipada: "Pratip.",
  Chaturthi: "Chatur.",
  Panchami: "Panch.",
  Ekadashi: "Ekad.",
  Dwadashi: "Dwad.",
  Trayodashi: "Trayod.",
  Chaturdashi: "Chaturd.",
  Sankranti: "Sankr.",
  Shivaratri: "Shiv.",
  Janmashtami: "Janma.",
  "New Year": "New yr",
};

function digits(value: string | number, lang: Lang) {
  const text = String(value);
  return lang === "ne" ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
}

export function PatroCalendar({
  lang,
  place,
  day,
  today,
  detailsOpen = false,
  sidebar = false,
  basePath = "/",
  collapsible = true,
}: {
  lang: Lang;
  place: Place;
  day: string;
  today?: string;
  detailsOpen?: boolean;
  sidebar?: boolean;
  basePath?: string;
  collapsible?: boolean;
}) {
  const bs = adToBs(day);
  const length = bsMonthLength(bs.year, bs.month);
  const firstAd = bsToAd(bs.year, bs.month, 1);
  const lastAd = bsToAd(bs.year, bs.month, length);
  const pad = weekdayIndex(firstAd);
  const selected = panchangForDay(day, place);
  const prev = bs.month === 1 ? { year: bs.year - 1, month: 12 } : { year: bs.year, month: bs.month - 1 };
  const next = bs.month === 12 ? { year: bs.year + 1, month: 1 } : { year: bs.year, month: bs.month + 1 };
  const monthName = lang === "ne" ? BS_MONTHS_NE[bs.month - 1] : BS_MONTHS_EN[bs.month - 1];
  const todayKey = today ?? day;

  const dayHref = (ad: string, open = false) =>
    `${basePath}?day=${ad}${open ? "&open=1" : ""}${open ? "#patro-details" : ""}`;

  return (
    <section className={sidebar ? "patro-sidebar" : "shell py-8"}>
      <SunriseGrahas panchang={selected} lang={lang} compact={sidebar} />
      <div className={sidebar ? "card p-3" : undefined}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className={`font-serif text-indigo ${sidebar ? "text-2xl" : "text-4xl"}`}>{t(lang, "patroTitle")}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{t(lang, "patroLead")}</p>
          <p className="mt-1 text-sm text-muted">
            {placeLabel(place, lang)} · {place.timeZone}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <PatroJump lang={lang} year={bs.year} month={bs.month} basePath={basePath} startYear={BS_START_YEAR} endYear={BS_END_YEAR} />
          <Link className="btn btn-ghost px-3 py-2 text-sm" href={dayHref(bsToAd(prev.year, prev.month, 1))}>
            {t(lang, "prevMonth")}
          </Link>
          <Link className="btn btn-ghost px-3 py-2 text-sm" href={dayHref(bsToAd(next.year, next.month, 1))}>
            {t(lang, "nextMonth")}
          </Link>
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <h3 className={`font-serif text-indigo ${sidebar ? "text-2xl" : "text-3xl"}`}>
          {monthName} {digits(bs.year, lang)}
        </h3>
        <p className="text-sm text-muted">
          {firstAd} – {lastAd}
        </p>
      </div>
      <div className="patro-grid mt-3 grid grid-cols-7 gap-1 text-center">
        {(lang === "ne" ? ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map(
          (name, index) => (
            <div key={name} className={`py-1 text-xs font-semibold ${index === 6 ? "text-saffron" : "text-indigo"}`}>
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
          const selectedDay = ad === day;
          const isToday = ad === todayKey;
          const saturday = weekdayIndex(ad) === 6;
          const badgeFull = lang === "ne" ? info.festivalBadgeNe : info.festivalBadgeEn;
          const badge = lang === "ne" ? badgeFull : (SHORT_BADGE[badgeFull] ?? badgeFull);
          const festivals = lang === "ne" ? info.festivalsNe : info.festivalsEn;
          const tithiFull = lang === "ne" ? info.tithiNe : info.tithiEn;
          return (
            <Link
              key={ad}
              href={dayHref(ad, true)}
              title={`${tithiFull}${festivals.length ? ` · ${festivals.join(", ")}` : ""}`}
              aria-current={selectedDay ? "date" : undefined}
              className={`patro-cell rounded-lg border px-0.5 py-1 no-underline ${selectedDay ? "patro-day-active border-indigo bg-indigo" : "border-line bg-card text-ink"} ${isToday ? "patro-day-today" : ""} ${saturday && !selectedDay ? "patro-day-sat" : ""}`}
            >
              <span className="block font-serif text-lg leading-none">{digits(gate, lang)}</span>
              <span className="mt-0.5 block text-[0.62rem] leading-3 opacity-75">{digits(ad.slice(8), lang)}</span>
              <span className="patro-badge mt-1 block text-[0.58rem] leading-3">{badge}</span>
              {isToday ? <span className="sr-only">{t(lang, "todayMark")}</span> : null}
            </Link>
          );
        })}
      </div>
      <PanchangCard
        panchang={selected}
        lang={lang}
        placeName={placeLabel(place, lang)}
        collapsible={collapsible}
        compact={sidebar}
        defaultOpen={detailsOpen}
        place={place}
        day={day}
        basePath={basePath}
      />
      </div>
    </section>
  );
}
