import React from "react";
import Link from "next/link";
import { PanchangCard } from "@/components/PanchangCard";
import { PatroDayScroll } from "@/components/PatroDayScroll";
import { PatroKeys } from "@/components/PatroKeys";
import { PatroJump } from "@/components/PatroJump";
import { SunriseGrahas } from "@/components/SunriseGrahas";
import { t } from "@/lib/i18n";
import { panchangForDay } from "@/lib/jyotish/panchang";
import { patroDayExtras } from "@/lib/jyotish/patro-day-details";
import { localClock, windowsForDay } from "@/lib/jyotish/muhurta-bhaskar";
import { isAdhikaMasa } from "@/lib/jyotish/lagan";
import { malmasForDay, malmasMarker, malmasNote, malmasOverlapping, malmasRange, malmasTitle } from "@/lib/jyotish/malmas";
import { saitWindowsForDay } from "@/lib/jyotish/jyotih-sara-sait";
import { eclipseBadge, eclipseContactLabel, eclipseDurationLabel, eclipseOnDay, eclipseTitle, eclipsesForMonth } from "@/lib/jyotish/eclipse";
import { panchakDateLabel, panchakDurationLabel, panchakEndLine, panchakForMonth, panchakStartLine } from "@/lib/jyotish/panchak";
import { rohiniDateLabel, rohiniDurationLabel, rohiniEntryLine, suryaNakshatraBadge, suryaNakshatraForMonth, suryaNakshatraTitle } from "@/lib/jyotish/rohini-surya";
import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { lohoBannerLabel, lohoYearForDay } from "@/lib/jyotish/loho";
import { BS_MONTHS_NE, adToBs, bsMonthLength, bsToAd } from "@/lib/jyotish/sambat";
import { AD_TABLE_END, AD_TABLE_START, adMonthDays, gregorianMonthName, selectedPatroDate } from "@/lib/patro-day";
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
  return lang === "ne" || lang === "hi" ? text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]) : text;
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
  const english = lang === "en";
  const adYear = Number(day.slice(0, 4));
  const adMonth = Number(day.slice(5, 7));
  const englishDays = english ? adMonthDays(adYear, adMonth) : [];
  const length = english ? englishDays.length : bsMonthLength(bs.year, bs.month);
  const firstAd = english ? englishDays[0] : bsToAd(bs.year, bs.month, 1);
  const lastAd = english ? englishDays[englishDays.length - 1] : bsToAd(bs.year, bs.month, length);
  const pad = weekdayIndex(firstAd);
  const selected = panchangForDay(day, place);
  const prevMonthDays = english
    ? adMonthDays(adMonth === 1 ? adYear - 1 : adYear, adMonth === 1 ? 12 : adMonth - 1)
    : [];
  const nextMonthDays = english
    ? adMonthDays(adMonth === 12 ? adYear + 1 : adYear, adMonth === 12 ? 1 : adMonth + 1)
    : [];
  const prev = english
    ? { ad: prevMonthDays[0] ?? "" }
    : bs.year === BS_START_YEAR && bs.month === 1
      ? { ad: "" }
      : { ad: bsToAd(bs.month === 1 ? bs.year - 1 : bs.year, bs.month === 1 ? 12 : bs.month - 1, 1) };
  const next = english
    ? { ad: nextMonthDays[0] ?? "" }
    : bs.year === BS_END_YEAR && bs.month === 12
      ? { ad: "" }
      : { ad: bsToAd(bs.month === 12 ? bs.year + 1 : bs.year, bs.month === 12 ? 1 : bs.month + 1, 1) };
  const monthName = english ? gregorianMonthName(day) : BS_MONTHS_NE[bs.month - 1];
  const lohoYear = lohoYearForDay(day);
  const todayKey = today ?? day;
  const suryaWindows = suryaNakshatraForMonth(firstAd, lastAd, place);
  const panchakWindows = panchakForMonth(firstAd, lastAd, place);
  const eclipseWindows = eclipsesForMonth(firstAd, lastAd, place);
  const selectedEclipses = eclipseOnDay(eclipseWindows, day);
  const selectedPanchak = panchakWindows.filter((window) => day === window.startDay || day === window.endDay);
  const extras = patroDayExtras(day, place, selected);
  const adhika = isAdhikaMasa(place, day);
  const monthDays = english ? englishDays : Array.from({ length }, (_, index) => bsToAd(bs.year, bs.month, index + 1));
  const monthMalmas = malmasOverlapping(place, monthDays);
  const todayMalmas = malmasForDay(place, todayKey);
  const sait = [

        ...(["bibaha", "bratabandha"] as const).flatMap((kind) =>
          windowsForDay(day, place, kind, adhika).windows.map((window) => {
            const start = localClock(window.start, place.timeZone);
            const end = localClock(window.end, place.timeZone);
            const name = kind === "bibaha" ? (lang === "en" ? "Bibaha" : "विवाह") : lang === "hi" ? "व्रतबंध" : lang === "ne" ? "व्रतबन्ध" : "Bratabandha";
            return `${name} ${start}–${end}`;
          }),
        ),
        ...(["griha", "pasni", "chuda"] as const).flatMap((kind) =>
          saitWindowsForDay(day, place, kind).map((window) => {
            const start = localClock(window.start, place.timeZone);
            const end = localClock(window.end, place.timeZone);
            const name = kind === "griha" ? (lang === "en" ? "Griha Pravesh" : lang === "hi" ? "गृह प्रवेश" : "गृहप्रवेश") : kind === "pasni" ? (lang === "en" ? "Pasni" : lang === "hi" ? "अन्नप्राशन" : "पास्नी") : lang === "en" ? "Chhewar" : lang === "hi" ? "चूड़ाकर्म" : "चूडाकर्म";
            return `${name} ${start}–${end}`;
          }),
        ),
      ];
  const selectedSurya = suryaWindows.filter((window) => {
    if (window.startDay === day) return true;
    if (day > window.startDay && day < window.endDay) return true;
    return day === window.endDay && !suryaWindows.some((other) => other.startDay === day);
  });

  const showPanchang = basePath !== "/patro";
  const selectedDate = selectedPatroDate(day, lang, selected.bsNe, selected.varaNe, weekdayIndex(day));
  const dayHref = (ad: string, open = false) =>
    basePath === "/patro"
      ? `${basePath}?day=${ad}#patro-day-details`
      : showPanchang
        ? `${basePath}?day=${ad}${open ? "&open=1" : ""}${open ? "#patro-details" : ""}`
        : `${basePath}?day=${ad}`;

  return (
    <section className={sidebar ? "patro-sidebar" : basePath === "/patro" ? "patro-page shell py-3" : "shell py-8"}>
      {basePath === "/patro" ? null : <SunriseGrahas panchang={selected} lang={lang} compact={sidebar} />}
      <div className={sidebar ? "card p-3" : undefined}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {basePath === "/patro" ? null : (
            <>
              <h2 className={`font-serif text-indigo ${sidebar ? "text-2xl" : "text-4xl"}`}>{t(lang, "patroTitle")}</h2>
              <p className="patro-calendar-label">
                {english ? "Gregorian calendar (AD)" : "विक्रम संवत् (BS)"}
              </p>
            </>
          )}
          <p className={`${basePath === "/patro" ? "" : "mt-1 "}text-sm text-muted`}>
            {placeLabel(place, lang)} · {place.timeZone}
          </p>
          {basePath === "/patro" ? (
            <p className="mt-1 text-sm">
              <Link href="/ekadashi">{lang === "hi" ? "एकादशी सूची" : lang === "ne" ? "एकादशी सूची" : "Ekadashi list"}</Link>
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <PatroJump lang={lang} year={english ? adYear : bs.year} month={english ? adMonth : bs.month} basePath={basePath} startYear={english ? Number(AD_TABLE_START.slice(0, 4)) : BS_START_YEAR} endYear={english ? Number(AD_TABLE_END.slice(0, 4)) : BS_END_YEAR} />
          <Link className="btn btn-ghost px-3 py-2 text-sm" href={dayHref(todayKey)}>
            {t(lang, "todayMark")}
          </Link>
          {prev.ad ? <Link className="btn btn-ghost px-3 py-2 text-sm" href={dayHref(prev.ad)}>
            {t(lang, "prevMonth")}
          </Link> : null}
          {next.ad ? <Link className="btn btn-ghost px-3 py-2 text-sm" href={dayHref(next.ad)}>
            {t(lang, "nextMonth")}
          </Link> : null}
        </div>
      </div>
      <div className="patro-month-banner mt-4">
        <p className="patro-selected-date font-serif text-xl leading-7">{selectedDate}</p>
        <p className="patro-selected-detail">
          {lang === "en" ? selected.tithiEn : selected.tithiNe}
          {(lang === "hi" ? selected.festivalsHi : lang === "en" ? selected.festivalsEn : selected.festivalsNe).length
            ? ` · ${(lang === "hi" ? selected.festivalsHi : lang === "en" ? selected.festivalsEn : selected.festivalsNe).join(", ")}`
            : ""}
          {selectedEclipses.map((window) => ` · ${eclipseTitle(window, lang)}`).join("")}
        </p>
        <h3 className={`mt-1 font-serif ${sidebar ? "text-2xl" : "text-3xl"}`}>
          {english ? monthName : `${monthName} ${digits(bs.year, lang)}`}
        </h3>
        <p className="patro-loho">{lohoBannerLabel(lohoYear, lang)}</p>
        {todayMalmas ? (
          <p className="patro-malmas-today">{malmasTitle(todayMalmas, lang)} · {malmasRange(todayMalmas, place, lang)}</p>
        ) : null}
      </div>
      {monthMalmas.map((span) => (
        <div key={span.start.toISOString()} className="patro-malmas-banner">
          <p className="patro-malmas-title">{malmasTitle(span, lang)}</p>
          <p>{malmasRange(span, place, lang)}</p>
          <p>{malmasNote(lang)}</p>
        </div>
      ))}
      {suryaWindows.length || panchakWindows.length || eclipseWindows.length ? (
        <div className="patro-notice-table-wrap mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={lang === "hi" ? "सूर्य गोचर, पंचक और ग्रहण" : lang === "ne" ? "सूर्य गोचर, पञ्चक र ग्रहण" : "Transit, Panchak, and eclipse"}>
          <table className="patro-notice-table">
            <thead>
              <tr>
                <th>{lang === "hi" ? "सूर्य गोचर / पंचक / ग्रहण" : lang === "ne" ? "सूर्य गोचर / पञ्चक / ग्रहण" : "Transit / Panchak / Eclipse"}</th>
                <th>{lang === "hi" ? "प्रवेश / आरंभ" : lang === "ne" ? "प्रवेश / आरम्भ" : "Start"}</th>
                <th>{lang === "hi" ? "निकास / समाप्त" : lang === "ne" ? "निर्गमन / समाप्त" : "End"}</th>
                <th>{lang === "en" ? "Duration" : "अवधि"}</th>
              </tr>
            </thead>
            <tbody>
              {suryaWindows.map((window) => (
                <tr key={`surya-${window.startUtc.toISOString()}`}>
                  <td>{suryaNakshatraTitle(window.index, lang)}</td>
                  <td>{rohiniDateLabel(window.startDay, lang)} · {digits(window.startClock, lang)}</td>
                  <td>{rohiniDateLabel(window.endDay, lang)} · {digits(window.endClock, lang)}</td>
                  <td>{rohiniDurationLabel(window, lang)}</td>
                </tr>
              ))}
              {panchakWindows.map((window) => (
                <tr key={`panchak-${window.startUtc.toISOString()}`}>
                  <td>{lang === "hi" ? "पंचक" : lang === "ne" ? "पञ्चक" : "Panchak"}</td>
                  <td>{panchakDateLabel(window.startDay, lang)} · {digits(window.startClock, lang)}</td>
                  <td>{panchakDateLabel(window.endDay, lang)} · {digits(window.endClock, lang)}</td>
                  <td>{panchakDurationLabel(window, lang)}</td>
                </tr>
              ))}
              {eclipseWindows.map((window) => (
                <tr key={`eclipse-${window.body}-${window.peakUtc.toISOString()}`}>
                  <td>{eclipseTitle(window, lang)}</td>
                  <td>{eclipseContactLabel(window, false, lang)}</td>
                  <td>{eclipseContactLabel(window, true, lang)}</td>
                  <td>{eclipseDurationLabel(window, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <PatroKeys>
      <div className="patro-grid mt-3 grid grid-cols-7 gap-1 text-center" role="grid" aria-label={t(lang, "patroTitle")}>
        {(lang === "hi" ? ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"] : lang === "ne" ? ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map(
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
          const ad = english ? englishDays[index] : bsToAd(bs.year, bs.month, gate);
          const info = panchangForDay(ad, place);
          const selectedDay = ad === day;
          const isToday = ad === todayKey;
          const saturday = weekdayIndex(ad) === 6;
          const suryaEntry = suryaWindows.find((window) => window.startDay === ad);
          const panchakStart = panchakWindows.find((window) => window.startDay === ad);
          const panchakEnd = panchakWindows.find((window) => window.endDay === ad);
          const dayEclipses = eclipseOnDay(eclipseWindows, ad);
          const badgeFull = lang === "hi" ? info.festivalBadgeHi : lang === "en" ? info.festivalBadgeEn : info.festivalBadgeNe;
          const badge = lang === "en" ? (SHORT_BADGE[badgeFull] ?? badgeFull) : badgeFull;
          const eventBadge = panchakStart
            ? (lang === "hi" ? "पंचक आरंभ" : lang === "ne" ? "पञ्चकारम्भ" : "Panchak")
            : panchakEnd
              ? (lang === "hi" ? "पंचक समाप्त" : lang === "ne" ? "पञ्चक समाप्त" : "Panchak end")
              : "";
          const suryaBadge = suryaEntry ? suryaNakshatraBadge(suryaEntry.index, lang) : "";
          const eclipseBadgeText = dayEclipses.map((window) => eclipseBadge(window, lang)).join(" · ");
          const festivals = lang === "hi" ? info.festivalsHi : lang === "en" ? info.festivalsEn : info.festivalsNe;
          const rohiniTitle = suryaEntry ? ` · ${rohiniEntryLine(suryaEntry, lang)}` : "";
          const panchakTitle = `${panchakStart ? ` · ${panchakStartLine(panchakStart, lang)}` : ""}${panchakEnd ? ` · ${panchakEndLine(panchakEnd, lang)}` : ""}`;
          const eclipseTitleText = dayEclipses.map((window) => ` · ${eclipseTitle(window, lang)}`).join("");
          const tithiFull = lang === "en" ? info.tithiEn : info.tithiNe;
          const badgeEn = info.festivalBadgeEn;
          const mark = badgeEn === "Ekadashi" || badgeEn === "Ekad."
            ? "patro-mark-ekadashi"
            : badgeEn === "Purnima"
              ? "patro-mark-purnima"
              : badgeEn === "Amavasya" || badgeEn === "Aunsi"
                ? "patro-mark-amavasya"
                : festivals.length || suryaEntry || panchakStart || panchakEnd || dayEclipses.length
                  ? "patro-mark-festival"
                  : "";
          return (
            <Link
              key={ad}
              href={dayHref(ad, true)}
              title={`${tithiFull}${festivals.length ? ` · ${festivals.join(", ")}` : ""}${rohiniTitle}${panchakTitle}${eclipseTitleText}`}
              aria-current={selectedDay ? "date" : undefined}
              className={`patro-cell rounded-lg border px-0.5 py-1 no-underline ${selectedDay ? "patro-day-active border-indigo bg-indigo" : "border-line bg-card text-ink"} ${isToday ? "patro-day-today" : ""} ${saturday && !selectedDay ? "patro-day-sat" : ""} ${!selectedDay ? mark : ""}`}
            >
              <span className="block font-serif text-lg leading-none">{digits(english ? Number(ad.slice(8)) : gate, lang)}</span>
              {english ? null : <span className="mt-0.5 block text-[0.62rem] leading-3 opacity-75">{digits(ad.slice(8), lang)}</span>}
              <span className="patro-badge mt-1 block text-[0.58rem] leading-3">{badge}</span>
              {eventBadge ? <span className="patro-badge mt-0.5 block text-[0.58rem] leading-3">{eventBadge}</span> : null}
              {suryaBadge ? <span className="patro-badge mt-0.5 block text-[0.58rem] leading-3">{suryaBadge}</span> : null}
              {eclipseBadgeText ? <span className="patro-badge mt-0.5 block text-[0.58rem] leading-3">{eclipseBadgeText}</span> : null}
              {isAdhikaMasa(place, ad) ? <span className="patro-badge patro-malmas-mark mt-0.5 block text-[0.58rem] leading-3">{malmasMarker(lang)}</span> : null}
              {isToday ? <span className="sr-only">{t(lang, "todayMark")}</span> : null}
            </Link>
          );
        })}
      </div>
      </PatroKeys>
      {basePath === "/patro" ? (
        <ul className="patro-legend" aria-label={lang === "hi" ? "संकेत" : lang === "ne" ? "संकेत" : "Legend"}>
          <li><span className="patro-legend-swatch patro-day-today" />{t(lang, "todayMark")}</li>
          <li><span className="patro-legend-swatch patro-day-active" />{lang === "hi" ? "चुना दिन" : lang === "ne" ? "छानिएको दिन" : "Selected"}</li>
          <li><span className="patro-legend-swatch patro-mark-festival" />{lang === "hi" ? "पर्व" : lang === "ne" ? "चाड" : "Festival"}</li>
          <li><span className="patro-legend-swatch patro-mark-ekadashi" />{lang === "en" ? "Ekadashi" : "एकादशी"}</li>
          <li><span className="patro-legend-swatch patro-mark-purnima" />{lang === "en" ? "Purnima" : lang === "hi" ? "पूर्णिमा" : "पूर्णिमा"}</li>
          <li><span className="patro-legend-swatch patro-mark-amavasya" />{lang === "en" ? "Amavasya" : lang === "hi" ? "अमावस्या" : "औंसी"}</li>
        </ul>
      ) : null}
      {basePath === "/patro" ? (
        <ol className="patro-agenda">
          {Array.from({ length }).map((_, index) => {
            const gate = index + 1;
            const ad = english ? englishDays[index] : bsToAd(bs.year, bs.month, gate);
            const info = panchangForDay(ad, place);
            const festivals = lang === "hi" ? info.festivalsHi : lang === "en" ? info.festivalsEn : info.festivalsNe;
            return (
              <li key={`agenda-${ad}`}>
                <Link href={dayHref(ad, true)}>
                  <strong>{digits(english ? Number(ad.slice(8)) : gate, lang)}</strong>
                  <span>{lang === "en" ? info.tithiEn : info.tithiNe}</span>
                  {festivals.filter((name) => name !== (lang === "en" ? info.tithiEn : info.tithiNe)).length ? (
                    <span>{festivals.filter((name) => name !== (lang === "en" ? info.tithiEn : info.tithiNe)).join(", ")}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      ) : null}
      {basePath === "/patro" ? (
        <div id="patro-day-details" className="patro-day-details">
          <PatroDayScroll day={day} />
          <PanchangCard
            panchang={selected}
            lang={lang}
            placeName={placeLabel(place, lang)}
            surya={selectedSurya}
            panchak={selectedPanchak}
            extras={extras}
            sait={sait}
            showGrahas={false}
          />
          {selectedEclipses.length ? (
            <ul className="mt-3 grid gap-1 text-sm">
              {selectedEclipses.map((window) => (
                <li key={`${window.body}-${window.peakUtc.toISOString()}`}>{eclipseTitle(window, lang)}</li>
              ))}
            </ul>
          ) : null}
          {adhika ? <p className="patro-malmas-detail">{malmasMarker(lang)}</p> : null}
        </div>
      ) : null}
      {showPanchang ? (
        <PanchangCard
          panchang={selected}
          lang={lang}
          placeName={placeLabel(place, lang)}
          collapsible={collapsible}
          compact={sidebar}
          defaultOpen={detailsOpen}
          surya={selectedSurya}
          panchak={selectedPanchak}
          extras={extras}
          sait={sait}
        />
      ) : null}
      {showPanchang && adhika ? <p className="patro-malmas-detail">{malmasMarker(lang)}</p> : null}
      </div>
    </section>
  );
}
