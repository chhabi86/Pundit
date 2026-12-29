"use client";

import React, { type ReactNode } from "react";
import type { buildChina } from "@/lib/jyotish/china";
import { neDigits } from "@/lib/jyotish/sambat";
import type { Lang } from "@/lib/site";

type China = ReturnType<typeof buildChina>;

const EN_GRAHA_LABEL: Record<string, string> = {
  Su: "Sun",
  Mo: "Moon",
  Ma: "Mars",
  Me: "Merc",
  Ju: "Jup",
  Ve: "Ven",
  Sa: "Sat",
  Ra: "Rahu",
  Ke: "Ketu",
};

function enGraha(shortEn: string) {
  return EN_GRAHA_LABEL[shortEn] ?? shortEn;
}

const HOUSE_POS = [
  [100, 48],
  [52, 24],
  [24, 52],
  [52, 100],
  [24, 148],
  [52, 176],
  [100, 152],
  [148, 176],
  [176, 148],
  [148, 100],
  [176, 52],
  [148, 24],
];

function LotusMark() {
  return (
    <svg className="china-lotus-svg" viewBox="0 0 240 96" aria-hidden="true">
      <path d="M118 90 C118 72 119 58 120 46" fill="none" stroke="#2a6f68" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M120 62 C104 58 90 50 86 40 C98 42 110 50 120 62 Z" fill="#2f8a82" />
      <path d="M120 62 C136 58 150 50 154 40 C142 42 130 50 120 62 Z" fill="#2f8a82" />
      <path d="M120 70 C108 68 98 62 96 54 C106 56 114 62 120 70 Z" fill="#3a9a90" />
      <path d="M120 70 C132 68 142 62 144 54 C134 56 126 62 120 70 Z" fill="#3a9a90" />
      <path d="M120 18 C128 32 128 44 120 54 C112 44 112 32 120 18 Z" fill="#b22222" />
      <path d="M120 54 C102 46 90 34 96 22 C106 32 114 42 120 54 Z" fill="#c4333c" />
      <path d="M120 54 C138 46 150 34 144 22 C134 32 126 42 120 54 Z" fill="#c4333c" />
      <path d="M120 54 C104 56 92 50 90 40 C102 44 112 50 120 54 Z" fill="#9e2a2b" />
      <path d="M120 54 C136 56 148 50 150 40 C138 44 128 50 120 54 Z" fill="#9e2a2b" />
      <path d="M120 54 C108 60 98 58 94 50 C104 50 112 52 120 54 Z" fill="#8d1f24" />
      <path d="M120 54 C132 60 142 58 146 50 C136 50 128 52 120 54 Z" fill="#8d1f24" />
      <circle cx="120" cy="42" r="4.2" fill="#e8b84a" />
      <circle cx="120" cy="42" r="1.8" fill="#9e2a2b" />
    </svg>
  );
}

function VineBorder({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`china-vine china-vine-${side}`} viewBox="0 0 28 640" preserveAspectRatio="none" aria-hidden="true">
      <path d="M14 0 C22 28 6 52 14 80 C22 108 6 132 14 160 C22 188 6 212 14 240 C22 268 6 292 14 320 C22 348 6 372 14 400 C22 428 6 452 14 480 C22 508 6 532 14 560 C22 588 6 612 14 640" fill="none" stroke="#9e2a2b" strokeWidth="1.6" />
      {Array.from({ length: 16 }, (_, index) => {
        const y = 18 + index * 40;
        const flip = index % 2 === 0 ? 1 : -1;
        return (
          <g key={`${side}-${index}`}>
            <path d={`M14 ${y} C${14 + 10 * flip} ${y - 8} ${14 + 12 * flip} ${y + 6} 14 ${y + 12}`} fill="none" stroke="#b22222" strokeWidth="1.2" />
            <circle cx={14 + 8 * flip} cy={y + 2} r="1.6" fill="#9e2a2b" />
          </g>
        );
      })}
    </svg>
  );
}

function LotusChart({ title, houses, lang }: { title: string; houses: China["lagnaChart"]; lang: Lang }) {
  const ne = lang === "ne";
  return (
    <div className="china-chart">
      <p className="china-chart-title">{title}</p>
      <svg viewBox="0 0 200 200" role="img" aria-label={title}>
        <rect x="4" y="4" width="192" height="192" fill="#fbf6ea" stroke="#9e2a2b" strokeWidth="1.5" />
        <rect x="8" y="8" width="184" height="184" fill="none" stroke="#b22222" strokeWidth="0.6" />
        <line x1="4" y1="4" x2="196" y2="196" stroke="#9e2a2b" strokeWidth="1" />
        <line x1="196" y1="4" x2="4" y2="196" stroke="#9e2a2b" strokeWidth="1" />
        <path d="M100 4 C132 38 132 66 100 100 C68 66 68 38 100 4 Z" fill="none" stroke="#1f6f78" strokeWidth="1.15" />
        <path d="M196 100 C162 132 134 132 100 100 C134 68 162 68 196 100 Z" fill="none" stroke="#1f6f78" strokeWidth="1.15" />
        <path d="M100 196 C68 162 68 134 100 100 C132 134 132 162 100 196 Z" fill="none" stroke="#1f6f78" strokeWidth="1.15" />
        <path d="M4 100 C38 68 66 68 100 100 C66 132 38 132 4 100 Z" fill="none" stroke="#1f6f78" strokeWidth="1.15" />
        {houses.map((house, index) => {
          const [x, y] = HOUSE_POS[index];
          return (
            <g key={`${title}-${index}`}>
              <text x={x} y={y - 10} textAnchor="middle" fontSize="8" fill="#9e2a2b">
                {ne ? house.rashi : house.rashiNumber}
              </text>
              <text x={x} y={y + 6} textAnchor="middle" fontSize="8" fill="#1c1712">
                {(ne ? house.planets : house.planetsEn).join(" ")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function DashaTable({
  title,
  note,
  labels,
  columns,
}: {
  title: string;
  note?: string;
  labels: string[];
  columns: string[][];
}) {
  return (
    <div className="china-dasha">
      <p className="china-dasha-sub">{title}</p>
      {note ? <p className="china-dasha-note">{note}</p> : null}
      <div className="china-dasha-scroll">
        <table>
          <tbody>
            {labels.map((label, row) => (
              <tr key={`${title}-${label || "lords"}`}>
                <th>{label}</th>
                {columns.map((column, index) => (
                  <td key={`${title}-${row}-${index}`}>{column[row]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DashaSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="china-dasha-section">
      <div className="china-rule" />
      <p>{title}</p>
      <div className="china-dasha-line" />
      {children}
    </section>
  );
}

export function ChinaScroll({
  china,
  childName,
  fatherName,
  motherName,
  lang,
  sample = false,
  printId,
}: {
  china: China;
  childName: string;
  fatherName: string;
  motherName: string;
  lang: Lang;
  sample?: boolean;
  printId?: string;
}) {
  const ne = lang === "ne";
  const nameLine = childName.trim()
    ? `${ne ? china.syllable : china.syllableEn} ${childName.trim()}`
    : ne
      ? china.syllable
      : china.syllableEn;
  const blank = "______";

  return (
    <article className={`china-scroll${sample ? " china-scroll-sample" : ""}`} id={printId}>
      <VineBorder side="left" />
      <VineBorder side="right" />
      {sample ? (
        <p className="china-sample-banner">
          {ne ? "परम्परागत नेपाली चिनाको नमुना" : "Sample Traditional Nepali Cheena Layout"}
        </p>
      ) : null}
      <header className="china-lotus">
        <LotusMark />
        <div className="china-flourish" />
      </header>
      <h2>श्रीगणेशाय नमः</h2>
      {ne ? null : <p className="china-invocation-en">Shri Ganeshaya Namah</p>}
      <p className="china-verse">
        {ne
          ? "गणेशमाद्यं प्रणम्य श्रीविघ्नराजं च सनातनम् । शङ्करोति इन्द्रादयो देवगणादि सर्वे पाया लिखोत निर्मल पत्रिकायाम् ॥"
          : "After bowing to Ganesha, this birth record is written on the traditional Cheena scroll."}
      </p>
      <div className="china-lines">
        {ne ? (
          <>
            <p>श्री शालिवाहनीय नृपवर शाके <b>{china.shaka}</b> श्री विक्रमादित्य राजेण श्री संवत् <b>{china.bsYear}</b> साल्</p>
            <p>सौरमास <b>{china.bsMonth}</b> दिनगता <b>{china.bsDay}</b> गते <b>{china.vara}</b> वासरे</p>
            <p>(रात्रौ गत घटी <b>{china.ratrau ? `${china.ratrau.ghati} पला ${china.ratrau.pala}` : "—"}</b>) प्रातोदय इष्ट घटी <b>{china.pratodaya.ghati}</b> पला <b>{china.pratodaya.pala}</b></p>
            {china.dayBirth ? null : <p>रातीको इष्टकाल दिनमान <b>{china.dinaman}</b> र रात्रौ गत घडी जोडेर सूर्योदयदेखि गनिन्छ।</p>}
            <p><b>{china.dayBirth ? "दिनको" : "राती"}</b> <b>{china.clock}</b> बजे</p>
            <p>लग्ने <b>{china.lagna}</b> अंशके <b>{china.lagnaDegree}</b> नवांशके <b>{china.navamsha}</b> द्रेष्काणे <b>{china.drekkana}</b> होरा <b>{china.hora}</b></p>
            <p>चान्द्रमास <b>{china.lunarMonth}</b> <b>{china.paksha}</b> पक्षे तिथौ <b>{china.tithi}</b> घटी <b>{neDigits(china.tithiEnd.ghati)}</b> पला <b>{neDigits(String(china.tithiEnd.pala).padStart(2, "0"))}</b> तस्य पर <b>{china.nextTithi}</b></p>
            <p>{china.tithiCompareNe} · जन्म तिथि <b>{china.birthTithi}</b></p>
            <p>नक्षत्रे <b>{china.nakshatra}</b> घटी <b>{neDigits(china.nakshatraEnd.ghati)}</b> पला <b>{neDigits(String(china.nakshatraEnd.pala).padStart(2, "0"))}</b> तस्या पर <b>{china.nextNakshatra}</b></p>
            <p>{china.nakCompareNe} · जन्म नक्षत्र <b>{china.birthNakshatra}</b></p>
            <p>जन्म नक्षत्र भुक्त <b>{china.bhukta}</b> भोग्या <b>{china.bhogya}</b> भभोग <b>{china.bhabhoga}</b></p>
            <p>योगे <b>{china.yoga}</b> घटी <b>{neDigits(china.yogaEnd.ghati)}</b> पला <b>{neDigits(String(china.yogaEnd.pala).padStart(2, "0"))}</b> तस्या पर <b>{china.nextYoga}</b></p>
            <p>{china.yogaCompareNe} · जन्म योग <b>{china.birthYoga}</b></p>
            <p>करणे <b>{china.karana}</b> घटी <b>{neDigits(china.karanaEnd.ghati)}</b> पला <b>{neDigits(String(china.karanaEnd.pala).padStart(2, "0"))}</b> तस्या पर <b>{china.nextKarana}</b></p>
            <p>{china.karanaCompareNe} · जन्म करण <b>{china.birthKarana}</b></p>
            <p>श्री सूर्ये <b>{china.ayana}</b> ऋतौ <b>{china.ritu}</b></p>
            <p>दिनमान <b>{china.dinaman}</b> रात्रीप्रमाण <b>{china.ratriman}</b> अहोरात्र घटी ६० पला ००</p>
            <p>राशौ <b>{china.moonRashi}</b> वर्ण <b>{china.varna}</b> योनि <b>{china.yoni}</b> वैर <b>{china.vaira}</b> गण <b>{china.gana}</b> नाडी <b>{china.nadi}</b></p>
            <p>श्रीमत् <b>{china.country}</b> देशे <b>{china.place}</b> ग्रामस्थाने जन्म</p>
            <p>श्री पिता नाम <b>{fatherName.trim() || blank}</b> माता नाम <b>{motherName.trim() || blank}</b></p>
            <p>जन्म नक्षत्र <b>{china.birthNakshatra}</b> चरणे <b>{china.pada}</b> नाम <b>{nameLine}</b></p>
            <p>चिनाको दिन <b>{neDigits(china.birthDate)}</b>{china.clockDateDiffers ? <> · घडीको मिति <b>{neDigits(china.clockDate)}</b></> : null}</p>
          </>
        ) : (
          <>
            <p>Shri Shalivahana Shaka <b>{china.shakaEn}</b> · Shri Vikramaditya Samvat <b>{china.bsYearEn}</b></p>
            <p>Cheena day <b>{china.birthDateEn}</b>{china.clockDateDiffers ? <> · Clock date <b>{china.clockDateEn}</b></> : null}</p>
            <p>Solar month <b>{china.bsMonthEn}</b> · Lunar month <b>{china.lunarMonthEn}</b> · Weekday <b>{china.varaEn}</b></p>
            <p>Birth time <b>{china.clockEn}</b> · {china.dayBirth ? "Day birth" : "Night birth"} · Ishta ghati <b>{china.pratodayaEn.ghati}</b> ghati <b>{china.pratodayaEn.pala}</b> pala, counted from sunrise</p>
            {china.ratrauEn ? <p>Night elapsed <b>{china.ratrauEn.ghati}</b> ghati <b>{china.ratrauEn.pala}</b> pala · Dinaman <b>{china.dinamanEn}</b> plus night elapsed</p> : null}
            <p>Lagna <b>{china.lagnaEn}</b> <b>{china.lagnaDegreeEn}</b> · Navamsha <b>{china.navamshaEn}</b> · Drekkana <b>{china.drekkanaEn}</b> · Hora <b>{china.horaEn}</b></p>
            <p>Paksha <b>{china.pakshaEn}</b> · Udaya tithi <b>{china.tithiEn}</b> until <b>{china.tithiEndEn}</b>, then <b>{china.nextTithiEn}</b></p>
            <p>{china.tithiCompareEn} · Birth tithi <b>{china.birthTithiEn}</b></p>
            <p>Udaya nakshatra <b>{china.nakshatraEn}</b> until <b>{china.nakshatraEndEn}</b>, then <b>{china.nextNakshatraEn}</b></p>
            <p>{china.nakCompareEn} · Birth nakshatra <b>{china.birthNakshatraEn}</b> pada <b>{china.padaEn}</b></p>
            <p>Birth nakshatra elapsed <b>{china.bhuktaEn}</b> · remaining <b>{china.bhogyaEn}</b> · full span <b>{china.bhabhogaEn}</b></p>
            <p>Udaya yoga <b>{china.yogaEn}</b> until <b>{china.yogaEndEn}</b>, then <b>{china.nextYogaEn}</b></p>
            <p>{china.yogaCompareEn} · Birth yoga <b>{china.birthYogaEn}</b></p>
            <p>Udaya karana <b>{china.karanaEn}</b> until <b>{china.karanaEndEn}</b>, then <b>{china.nextKaranaEn}</b></p>
            <p>{china.karanaCompareEn} · Birth karana <b>{china.birthKaranaEn}</b></p>
            <p>Ayana <b>{china.ayanaEn}</b> · Season <b>{china.rituEn}</b></p>
            <p>Dinaman <b>{china.dinamanEn}</b> · Ratriman <b>{china.ratrimanEn}</b></p>
            <p>Moon rashi <b>{china.moonRashiEn}</b> · Varna <b>{china.varnaEn}</b> · Yoni <b>{china.yoniEn}</b> · Vaira <b>{china.vairaEn}</b> · Gana <b>{china.ganaEn}</b> · Nadi <b>{china.nadiEn}</b></p>
            <p>Birth place <b>{china.placeEn}</b>, <b>{china.countryEn}</b></p>
            <p>Father <b>{fatherName.trim() || blank}</b> · Mother <b>{motherName.trim() || blank}</b></p>
            <p>Namakshar / Name <b>{nameLine}</b></p>
          </>
        )}
      </div>
      <div className="china-rule" />
      <h3>{ne ? "ग्रह स्पष्ट" : "Graha Spashta"}</h3>
      <div className="china-rule" />
      <div className="china-graha">
        <table>
          <thead>
            <tr>
              <th scope="col">{ne ? "ग्रह" : "Graha"}</th>
              {china.grahas.map((graha) => (
                <th key={graha.id} scope="col">
                  {ne ? graha.short : graha.shortEn}
                  {graha.retro ? <span>{ne ? " व" : " R"}</span> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{ne ? "गत राशि" : "Gata Rashi"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-rashi`}>{ne ? graha.rashi : graha.rashiEn}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">{ne ? "अंश" : "Amsha"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-amsha`}>{ne ? graha.degree : graha.degreeEn}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">{ne ? "कला" : "Kala"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-kala`}>{ne ? graha.minute : graha.minuteEn}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">{ne ? "विकला" : "Vikala"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-vikala`}>{ne ? graha.second : graha.secondEn}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="china-rule" />
      <div className="china-charts">
        <LotusChart title={ne ? "लग्न" : "Lagna"} houses={china.lagnaChart} lang={lang} />
        <LotusChart title={ne ? "राशि" : "Rashi"} houses={china.moonChart} lang={lang} />
      </div>
      {ne ? null : (
        <p className="china-dasha-note">Merc Mercury · Jup Jupiter · Ven Venus · Sat Saturn</p>
      )}
      <p className="china-swipe-hint">{ne ? "दशा तालिका दायाँ–बायाँ सार्न सकिन्छ।" : "Swipe the dasha tables sideways to see every column."}</p>
      <DashaSection title={ne ? "त्रिभागी दशा" : "Tribhagi Dasha"}>
        <DashaTable
          title={ne ? "त्रिभागी सामान्य" : "Tribhagi overview"}
          labels={ne ? ["", "वर्ष", "महिना", "जम्मा वर्ष", "जम्मा महिना"] : ["", "Years", "Months", "Age years", "Age months"]}
          columns={china.tribhagiSamanya.map((row) =>
            ne
              ? [row.short, row.years, row.months, row.totalYears, row.totalMonths]
              : [enGraha(row.shortEn), row.yearsEn, row.monthsEn, row.totalYearsEn, row.totalMonthsEn],
          )}
        />
        <div className="china-dasha-line" />
        <DashaTable
          title={ne ? "त्रिभागी भुक्त" : "Tribhagi with dates"}
          note={ne ? china.tribhagiBalance : china.tribhagiBalanceEn}
          labels={ne ? ["", "वर्ष", "महिना", "जम्मा वर्ष", "जम्मा महिना"] : ["", "Years", "Months", "Age years", "Age months"]}
          columns={china.tribhagiBhukta.map((row) =>
            ne
              ? [row.short, row.years, row.months, row.totalYears, row.totalMonths]
              : [enGraha(row.shortEn), row.yearsEn, row.monthsEn, row.totalYearsEn, row.totalMonthsEn],
          )}
        />
      </DashaSection>
      <DashaSection title={ne ? "योगिनी दशा" : "Yogini Dasha"}>
        <DashaTable
          title={ne ? "योगिनी सामान्य" : "Yogini overview"}
          labels={ne ? ["", "वर्ष", "१ चक्र", "२ चक्र"] : ["", "Years", "Cycle 1", "Cycle 2"]}
          columns={china.yoginiSamanya.map((row) =>
            ne ? [row.short, row.years, row.cycle1, row.cycle2] : [row.nameEn, row.yearsEn, row.cycle1En, row.cycle2En],
          )}
        />
        <div className="china-dasha-line" />
        <DashaTable
          title={ne ? "योगिनी भुक्त" : "Yogini with dates"}
          note={ne ? china.yoginiBalance : china.yoginiBalanceEn}
          labels={ne ? ["", "वर्ष", "१ चक्र", "२ चक्र", "संवत्"] : ["", "Years", "Cycle 1", "Cycle 2", "Ends"]}
          columns={china.yoginiBhukta.map((row) =>
            ne
              ? [row.short, row.years, row.cycle1, row.cycle2, row.samvat]
              : [row.nameEn, row.yearsEn, row.cycle1En, row.cycle2En, row.endIso],
          )}
        />
      </DashaSection>
      <DashaSection title={ne ? "विंशोत्तरी दशा" : "Vimshottari Dasha"}>
        <DashaTable
          title={ne ? "विंशोत्तरी सामान्य" : "Vimshottari overview"}
          labels={ne ? ["", "वर्ष", "जम्मा"] : ["", "Years", "Total"]}
          columns={china.vimshottariSamanya.map((row) => (ne ? [row.short, row.years, row.total] : [enGraha(row.shortEn), row.yearsEn, row.totalEn]))}
        />
        <div className="china-dasha-line" />
        <DashaTable
          title={ne ? "विंशोत्तरी भुक्त" : "Vimshottari with dates"}
          note={ne ? china.vimshottariBalance : china.vimshottariBalanceEn}
          labels={ne ? ["", "वर्ष", "महिना"] : ["", "Years", "Months"]}
          columns={china.vimshottariBhukta.map((row) =>
            ne ? [row.short, row.years, row.months] : [enGraha(row.shortEn), row.yearsEn, row.monthsEn],
          )}
        />
      </DashaSection>
    </article>
  );
}
