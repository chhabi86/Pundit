import React from "react";
import type { Lang } from "@/lib/site";
import { t } from "@/lib/i18n";
import type { Panchang } from "@/lib/jyotish/panchang";
import { formatGregorian } from "@/lib/patro-day";
import { panchakEndLine, panchakNoticeLines, panchakStartLine, type PanchakWindow } from "@/lib/jyotish/panchak";
import { rohiniEntryLine, rohiniNoticeLines, type SuryaNakshatraWindow } from "@/lib/jyotish/rohini-surya";
import type { PatroDayExtras } from "@/lib/jyotish/patro-day-details";
import { VARA_HI } from "@/lib/jyotish/constants";

export function PanchangCard({
  panchang,
  lang,
  placeName,
  collapsible = false,
  compact = false,
  defaultOpen = false,
  surya = [],
  panchak = [],
  extras,
  sait = [],
  showGrahas = true,
}: {
  panchang: Panchang;
  lang: Lang;
  placeName: string;
  collapsible?: boolean;
  compact?: boolean;
  defaultOpen?: boolean;
  surya?: SuryaNakshatraWindow[];
  panchak?: PanchakWindow[];
  extras?: PatroDayExtras;
  sait?: string[];
  showGrahas?: boolean;
}) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const neText = (value: string) => (ne ? value.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : value);
  const ghadi = (value: string) => neText(ne ? value.replace("ghadi", hi ? "घड़ी" : "घडी").replace("pala", hi ? "पल" : "पला") : value);
  const dinaman = hi
    ? panchang.dinaman.replace(" h ", " घंटे ").replace(" min", " मिनट")
    : ne
      ? panchang.dinaman.replace(" h ", " घण्टा ").replace(" min", " मिनेट")
      : panchang.dinaman;
  const festivals = hi ? panchang.festivalsHi : ne ? panchang.festivalsNe : panchang.festivalsEn;
  const rows: [string, string][] = [
    [t(lang, "bsDate"), ne ? panchang.bsNe : panchang.bsEn],
    [t(lang, "adDate"), ne ? panchang.day : formatGregorian(panchang.day)],
    [t(lang, "vara"), hi ? (VARA_HI[["Ravivar", "Somvar", "Mangalvar", "Budhavar", "Guruvar", "Shukravar", "Shanivar"].indexOf(panchang.varaEn)] ?? panchang.varaNe) : ne ? panchang.varaNe : panchang.varaEn],
    [t(lang, "nepalSambat"), ne ? panchang.nepalSambatNe : panchang.nepalSambatEn],
    [t(lang, "shaka"), ne ? panchang.shakaNe : panchang.shakaEn],
    [t(lang, "lunarMonth"), `${ne ? panchang.lunarMonthNe : panchang.lunarMonthEn} · ${ne ? "पूर्णिमान्त" : "Purnimanta"}`],
    ...(extras ? [
      [ne ? "ऋतु" : "Ritu", ne ? extras.rituNe : extras.rituEn],
      [ne ? "अयन" : "Ayana", ne ? extras.ayanaNe : extras.ayanaEn],
    ] as [string, string][] : []),
    [t(lang, "paksha"), ne ? panchang.pakshaNe : panchang.pakshaEn],
    [
      t(lang, "tithi"),
      `${ne ? panchang.tithiNe : panchang.tithiEn} · ${t(lang, "ends")} ${panchang.tithiEndsNpt} · ${ghadi(panchang.tithiEndsGhadi)}${extras && (ne ? extras.nextTithiNe : extras.nextTithiEn) ? ` · ${ne ? "त्यसपछि" : "then"} ${ne ? extras.nextTithiNe : extras.nextTithiEn}` : ""}`,
    ],
    [
      t(lang, "nakshatra"),
      `${ne ? panchang.nakshatraNe : panchang.nakshatraEn}, ${t(lang, "pada")} ${panchang.nakshatraPada} · ${t(lang, "ends")} ${panchang.nakshatraEndsNpt} · ${ghadi(panchang.nakshatraEndsGhadi)}${extras && (ne ? extras.nextNakshatraNe : extras.nextNakshatraEn) ? ` · ${ne ? "त्यसपछि" : "then"} ${ne ? extras.nextNakshatraNe : extras.nextNakshatraEn}` : ""}`,
    ],
    [t(lang, "yoga"), `${ne ? panchang.yogaNe : panchang.yogaEn} · ${t(lang, "ends")} ${panchang.yogaEndsNpt} · ${ghadi(panchang.yogaEndsGhadi)}${extras && (ne ? extras.nextYogaNe : extras.nextYogaEn) ? ` · ${ne ? "त्यसपछि" : "then"} ${ne ? extras.nextYogaNe : extras.nextYogaEn}` : ""}`],
    [t(lang, "karana"), `${ne ? panchang.karanaNe : panchang.karanaEn} · ${t(lang, "ends")} ${panchang.karanaEndsNpt} · ${ghadi(panchang.karanaEndsGhadi)}${extras && (ne ? extras.nextKaranaNe : extras.nextKaranaEn) ? ` · ${ne ? "त्यसपछि" : "then"} ${ne ? extras.nextKaranaNe : extras.nextKaranaEn}` : ""}`],
    [
      t(lang, "moonRashi"),
      `${ne ? panchang.moonRashiNe : `${panchang.moonRashiRoman} · ${panchang.moonRashiEn}`} · ${t(lang, "ends")} ${panchang.moonRashiEndsNpt} · ${ghadi(panchang.moonRashiEndsGhadi)}`,
    ],
    [t(lang, "sunRashi"), ne ? panchang.sunRashiNe : panchang.sunRashiEn],
    [t(lang, "namakshar"), ne ? panchang.moonNamaksharNe || panchang.moonNamakshar : panchang.moonNamakshar],
    [t(lang, "sunrise"), panchang.sunriseNpt],
    [t(lang, "sunset"), panchang.sunsetLocal],
    [t(lang, "dinaman"), extras ? `${dinaman} · ${ghadi(extras.dinamanGhadi)}` : dinaman],
    ...(extras ? [[ne ? "रात्रिमान" : "Ratriman", ghadi(extras.ratrimanGhadi)] as [string, string]] : []),
    [t(lang, "moonrise"), panchang.moonriseLocal],
    [t(lang, "moonset"), panchang.moonsetLocal],
    [t(lang, "ayanamsa"), `${panchang.ayanamsa.toFixed(4)}°`],
    [t(lang, "rahuKalam"), panchang.rahuEn],
    [t(lang, "yamaganda"), panchang.yamagandaEn],
    [t(lang, "gulika"), panchang.gulikaEn],
    [t(lang, "abhijit"), panchang.abhijitEn],
    ...(extras ? [
      [ne ? "ब्रह्म मुहूर्त" : "Brahma Muhurta", extras.brahmaEn],
      [ne ? "दिशाशूल" : "Dishashool", ne ? extras.dishashoolNe : extras.dishashoolEn],
      [ne ? "चन्द्रवास" : "Chandra vaas", ne ? extras.chandraVaasNe : extras.chandraVaasEn],
    ] as [string, string][] : []),
    ...(extras?.bhadraEn.length ? [[ne ? "भद्रा / विष्टि" : "Bhadra / Vishti", extras.bhadraEn.join("; ")] as [string, string]] : []),
    ...(extras?.sankrantiEn ? [[ne ? "संक्रान्ति" : "Sankranti", ne ? extras.sankrantiNe : extras.sankrantiEn] as [string, string]] : []),
    ...(sait.length ? [[ne ? "साइत" : "Sait", sait.join("; ")] as [string, string]] : []),
  ];

  const title = `${t(lang, "panchangTitle")} · ${placeName}`;
  const heading = hi
    ? `${panchang.bsNe.replace("वैशाख", "बैसाख").replace("असार", "आषाढ़").replace("साउन", "सावन").replace("भदौ", "भादों").replace("असोज", "आश्विन").replace("कात्तिक", "कार्तिक").replace("मंसिर", "अगहन").replace("पुस", "पूस").replace("चैत", "चैत्र")}, ${VARA_HI[["Ravivar", "Somvar", "Mangalvar", "Budhavar", "Guruvar", "Shukravar", "Shanivar"].indexOf(panchang.varaEn)] ?? panchang.varaNe}`
    : ne ? `${panchang.bsNe}, ${panchang.varaNe}` : `${formatGregorian(panchang.day)}, ${panchang.varaEn}`;
  const clock = (value: string) => {
    const time = value.includes(",") ? value.split(",").pop()?.trim() ?? value : value;
    return ne ? time.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit) : time;
  };
  const sunLine = ne
    ? `सूर्योदय: ${clock(panchang.sunriseNpt)} · सूर्यास्त: ${clock(panchang.sunsetLocal)}`
    : `Sunrise (सूर्योदय): ${clock(panchang.sunriseNpt)} · Sunset (सूर्यास्त): ${clock(panchang.sunsetLocal)}`;
  const details = (
    <>
      <p className="mt-3 font-serif text-xl leading-7 text-indigo">{heading}</p>
      <p className="text-sm text-muted">
        {ne ? neText(panchang.day) : formatGregorian(panchang.day)} · {ne ? panchang.nepalSambatNe : panchang.nepalSambatEn}
      </p>
      <p className="patro-sun-line mt-2 text-sm font-semibold leading-6 text-indigo">{sunLine}</p>
      {surya.map((window) => (
        <div key={window.startUtc.toISOString()} className="rohini-surya-notice mt-3">
          <p className="font-semibold">{panchang.day === window.startDay ? rohiniEntryLine(window, lang) : rohiniNoticeLines(window, lang).title}</p>
          <p>{rohiniNoticeLines(window, lang).start}</p>
          <p>{rohiniNoticeLines(window, lang).end}</p>
          <p>{rohiniNoticeLines(window, lang).duration}</p>
        </div>
      ))}
      {panchak.map((window) => (
        <div key={window.startUtc.toISOString()} className="rohini-surya-notice mt-3">
          <p className="font-semibold">
            {panchang.day === window.startDay ? panchakStartLine(window, lang) : panchang.day === window.endDay ? panchakEndLine(window, lang) : panchakNoticeLines(window, lang).title}
          </p>
          <p>{panchakNoticeLines(window, lang).start}</p>
          <p>{panchakNoticeLines(window, lang).end}</p>
          <p>{panchakNoticeLines(window, lang).duration}</p>
        </div>
      ))}
      {festivals.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {festivals.map((name) => (
            <li key={name} className="rounded-full bg-[#f3e6d4] px-2.5 py-1 text-sm font-semibold text-saffron">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">{t(lang, "noFestival")}</p>
      )}
      <p className="mt-3 text-sm leading-6 text-muted">{t(lang, "panchangLead")}</p>
      <dl className={`mt-4 grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-indigo">{label}</dt>
            <dd className="leading-6">{neText(value)}</dd>
          </div>
        ))}
      </dl>
      {showGrahas ? (
        <>
          <h3 className="mt-5 font-serif text-2xl text-indigo">{t(lang, "grahaTitle")}</h3>
          <ul className={`mt-2 grid gap-1 text-sm ${compact ? "" : "sm:grid-cols-2"}`}>
            {panchang.grahas.map((graha) => (
              <li key={graha.id}>
                {ne ? graha.nameNe : graha.nameEn}: {ne ? graha.rashiNe : graha.rashiEn} {neText(graha.degree.toFixed(2))}°
                {graha.retrograde ? ` · ${t(lang, "retrograde")}` : ""}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );

  if (collapsible) {
    return (
      <details id="patro-details" className="panchang-fold card mt-4 p-4" open={defaultOpen || undefined}>
        <summary className="flex cursor-pointer flex-col items-start gap-2">
          <span className="font-serif text-xl leading-7 text-indigo">{title}</span>
          <span className="text-sm text-muted">{heading}</span>
          <span className="patro-sun-summary text-sm font-semibold leading-6 text-indigo">{sunLine}</span>
          <span className="panchang-show inline-flex rounded-full border border-line px-3 py-1 text-sm font-semibold text-indigo">
            {t(lang, "panchangShow")}
          </span>
          <span className="panchang-hide inline-flex rounded-full border border-line px-3 py-1 text-sm font-semibold text-indigo">
            {t(lang, "panchangHide")}
          </span>
        </summary>
        {details}
      </details>
    );
  }

  return (
    <section className="card mt-8 p-5">
      <h2 className="font-serif text-3xl text-indigo">{title}</h2>
      {details}
    </section>
  );
}
