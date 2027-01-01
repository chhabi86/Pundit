"use client";

import React, { Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import type { buildChina } from "@/lib/jyotish/china";
import { ApprovalBanner } from "@/components/ApprovalBanner";
import { PremiumPrintSignature } from "@/components/PremiumPrintSignature";
import {
  cheenaBhuktaLine,
  cheenaEnglishAngaLine,
  cheenaKarana,
  cheenaKaranaLine,
  cheenaLagnaLine,
  cheenaNakshatraLine,
  cheenaNumber,
  cheenaRashiLine,
  cheenaTithiLine,
  cheenaYogaLine,
  CHEENA_NAKSHATRA,
  CHEENA_RASHI,
  CHEENA_YOGA,
  cheenaYoni,
  drekkanaSignIndex,
} from "@/lib/jyotish/cheena-lines";
import { splitCheenaNumbers, splitCheenaValues } from "@/lib/jyotish/cheena-numbers";
import { RASHIS } from "@/lib/rashis";
import { neDigits } from "@/lib/jyotish/sambat";
import { cheenaDisplayName } from "@/lib/devanagari-name";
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

function paintCheenaNumbers(node: ReactNode): ReactNode {
  if (node == null || typeof node === "boolean") return node;
  if (typeof node === "string" || typeof node === "number") {
    const parts = splitCheenaNumbers(String(node));
    if (parts.length === 1 && !parts[0].number) return parts[0].text;
    return parts.map((part, index) =>
      part.number ? (
        <span className="china-num" key={index}>
          {part.text}
        </span>
      ) : (
        part.text
      ),
    );
  }
  if (Array.isArray(node)) {
    return node.map((child, index) => <Fragment key={index}>{paintCheenaNumbers(child)}</Fragment>);
  }
  if (isValidElement(node)) {
    const child = (node.props as { children?: ReactNode }).children;
    if (child == null) return node;
    return cloneElement(node, undefined, paintCheenaNumbers(child));
  }
  return node;
}

function CheenaNumbers({ children }: { children: ReactNode }) {
  return <>{paintCheenaNumbers(children)}</>;
}

function drekkanaSignName(china: China) {
  const drekkanaNumber = Number(String(china.drekkana).replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit))));
  return CHEENA_RASHI[drekkanaSignIndex(RASHIS.findIndex((item) => item.ne === china.lagna), drekkanaNumber)] ?? "";
}

function cheenaValueNames(china: China, lang: Lang) {
  if (lang === "en") {
    return [
      china.bsMonthEn,
      china.lunarMonthEn,
      china.varaEn,
      china.dayBirth ? "Day birth" : "Night birth",
      china.lagnaEn,
      china.navamshaEn,
      china.horaEn,
      china.udayaPakshaEn,
      china.udayaTithiNameEn,
      china.birthTithiEn,
      china.udayaNakshatraEn,
      china.birthNakshatraEn,
      china.udayaYogaEn,
      china.birthYogaEn,
      china.udayaKaranaEn,
      china.birthKaranaEn,
      china.ayanaEn,
      china.rituEn,
      china.moonRashiEn,
      china.varnaEn,
      china.yoniEn,
      china.vairaEn,
      china.ganaEn,
      china.nadiEn,
    ];
  }
  return [
    china.bsMonth,
    china.vara,
    lang === "hi" ? (china.dayBirth ? "दिन" : "रात") : china.dayBirth ? "दिनको" : "राती",
    china.lagna,
    china.navamsha,
    drekkanaSignName(china),
    china.hora,
    china.lunarMonth,
    china.udayaPaksha,
    china.udayaTithiName,
    china.birthTithi,
    china.udayaNakshatra,
    china.birthNakshatra,
    china.udayaYoga,
    china.birthYoga,
    cheenaKarana(china.udayaKarana).name,
    cheenaKarana(china.birthKarana).name,
    china.ayana,
    china.ritu,
    china.moonRashi,
    china.varna,
    cheenaYoni(china.yoni).name,
    cheenaYoni(china.vaira).name,
    china.gana,
    china.nadi,
  ];
}

function paintCheenaValues(node: ReactNode, values: readonly string[]): ReactNode {
  if (node == null || typeof node === "boolean") return node;
  if (typeof node === "string" || typeof node === "number") {
    const parts = splitCheenaValues(String(node), values);
    if (parts.length === 1 && !parts[0].value) return parts[0].text;
    return parts.map((part, index) => (part.value ? <b key={index}>{part.text}</b> : part.text));
  }
  if (Array.isArray(node)) {
    return node.map((child, index) => <Fragment key={index}>{paintCheenaValues(child, values)}</Fragment>);
  }
  if (isValidElement(node)) {
    if (node.type === "b") return node;
    const child = (node.props as { children?: ReactNode }).children;
    if (child == null) return node;
    return cloneElement(node, undefined, paintCheenaValues(child, values));
  }
  return node;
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

function ChartText({ text, x, y, size }: { text: string; x: number; y: number; size: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fill="#1c1712">
      {splitCheenaNumbers(text).map((part, index) => (
        <tspan key={`${text}-${index}`} fill={part.number ? "#9e2a2b" : "#1c1712"}>
          {part.text}
        </tspan>
      ))}
    </text>
  );
}

function LotusChart({
  title,
  houses,
  lang,
}: {
  title: string;
  houses: China["lagnaChart"] | China["amshaChart"];
  lang: Lang;
}) {
  const ne = lang !== "en";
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
          const planets = ne ? house.planets : house.planetsEn;
          const stack = ("stack" in house && house.stack) || planets.length > 2;
          return (
            <g key={`${title}-${index}`}>
              <text x={x} y={y - 10} textAnchor="middle" fontSize="8" fontWeight="700" fill="#9e2a2b">
                {ne ? house.rashi : house.rashiNumber}
              </text>
              {stack
                ? planets.map((planet, line) => (
                    <ChartText key={`${title}-${index}-${line}`} text={planet} x={x} y={y - 2 + line * 6.2} size={planets.length > 5 ? 4.6 : 5.5} />
                  ))
                : <ChartText text={planets.join(" ")} x={x} y={y + 6} size={8} />}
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
      {note ? <p className="china-dasha-note"><CheenaNumbers>{note}</CheenaNumbers></p> : null}
      <div className="china-dasha-scroll">
        <table>
          <tbody>
            {labels.map((label, row) => (
              <tr key={`${title}-${label || "lords"}`}>
                <th><CheenaNumbers>{label}</CheenaNumbers></th>
                {columns.map((column, index) => (
                  <td key={`${title}-${row}-${index}`}><CheenaNumbers>{column[row]}</CheenaNumbers></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function periodDates(
  row: { startNe: string; endNe: string; startHi: string; endHi: string; startEn: string; endEn: string },
  lang: Lang,
) {
  if (lang === "hi") return { start: row.startHi, end: row.endHi };
  if (lang === "ne") return { start: row.startNe, end: row.endNe };
  return { start: row.startEn, end: row.endEn };
}

function VimshottariPeriodTable({
  periods,
  lang,
}: {
  periods: China["vimshottariPeriods"];
  lang: Lang;
}) {
  const hi = lang === "hi";
  const ne = lang !== "en";
  const title = hi ? "दशा–अंतर्दशा तालिका" : ne ? "दशा–अन्तरदशा तालिका" : "Dasha–Antardasha table";
  const headers = hi
    ? ["महादशा", "अंतर्दशा", "से", "तक"]
    : ne
      ? ["महादशा", "अन्तरदशा", "देखि", "सम्म"]
      : ["Mahadasha", "Antardasha", "From", "To"];
  const currentMark = ne ? "हाल" : "current";
  return (
    <div className="china-dasha china-dasha-periods">
      <p className="china-dasha-sub">{title}</p>
      <div className="china-dasha-scroll">
        <table className="china-dasha-period-table">
          <caption className="china-dasha-caption">{title}</caption>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col">{header}</th>
              ))}
            </tr>
          </thead>
          {periods.map((maha) => {
            const mahaDates = periodDates(maha, lang);
            const mahaName = ne ? maha.short : maha.nameEn;
            return (
              <tbody key={`${maha.lord}-${maha.startEn}`} className={maha.current ? "is-current-maha" : undefined}>
                <tr className="china-dasha-maha">
                  <th colSpan={4} scope="colgroup">
                    <CheenaNumbers>
                      {mahaName}: {mahaDates.start} – {mahaDates.end}
                      {maha.current ? ` · ${currentMark}` : ""}
                    </CheenaNumbers>
                  </th>
                </tr>
                {maha.antardashas.map((antar) => {
                  const antarDates = periodDates(antar, lang);
                  return (
                    <tr key={`${antar.lord}-${antar.startEn}`} className={antar.current ? "is-current" : undefined}>
                      <td><CheenaNumbers>{mahaName}</CheenaNumbers></td>
                      <td>
                        <CheenaNumbers>
                          {ne ? antar.short : antar.nameEn}
                          {antar.current ? ` · ${currentMark}` : ""}
                        </CheenaNumbers>
                      </td>
                      <td><CheenaNumbers>{antarDates.start}</CheenaNumbers></td>
                      <td><CheenaNumbers>{antarDates.end}</CheenaNumbers></td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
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
  signed = false,
}: {
  china: China;
  childName: string;
  fatherName: string;
  motherName: string;
  lang: Lang;
  sample?: boolean;
  printId?: string;
  signed?: boolean;
}) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const shownChild = cheenaDisplayName(childName, ne);
  const shownFather = cheenaDisplayName(fatherName, ne);
  const shownMother = cheenaDisplayName(motherName, ne);
  const nameLine = shownChild
    ? `${ne ? china.syllable : china.syllableEn} ${shownChild}`
    : ne
      ? china.syllable
      : china.syllableEn;
  const cheenaDay = hi
    ? <>जन्म दिनांक <b>{neDigits(china.clockDate)}</b></>
    : ne
      ? <>जन्म मिति <b>{neDigits(china.clockDate)}</b></>
      : <>Date of birth <b>{china.clockDateEn}</b></>;
  const blank = "______";

  return (
    <article className={`china-scroll${sample ? " china-scroll-sample" : ""}`} id={printId}>
      <VineBorder side="left" />
      <VineBorder side="right" />
      {sample ? (
        <p className="china-sample-banner">
          {hi ? "पारंपरिक चीना का नमूना" : ne ? "परम्परागत नेपाली चिनाको नमुना" : "Sample Traditional Nepali Cheena Layout"}
        </p>
      ) : null}
      <header className="china-lotus">
        <LotusMark />
        <div className="china-flourish" />
      </header>
      <h2>श्रीगणेशाय नमः</h2>
      {ne ? null : <p className="china-invocation-en">Shri Ganeshaya Namah</p>}
      <p className="china-day"><CheenaNumbers>{cheenaDay}</CheenaNumbers></p>
      <p className="china-verse">
        {ne
          ? "गणेशमाद्यं प्रणम्य श्रीविघ्नराजं च सनातनम् । शङ्करोति इन्द्रादयो देवगणादि सर्वे पाया लिखोत निर्मल पत्रिकायाम् ॥"
          : "After bowing to Ganesha, this birth record is written on the traditional Cheena scroll."}
      </p>
      <div className="china-lines">
        <CheenaNumbers>
        <p className="china-flow">
        {(ne ? [
            <>श्री शालिवाहनीय नृपवर शाके <b>{china.shaka}</b> श्री विक्रमादित्य राजेण श्री संवत् <b>{china.bsYear}</b> साल्</>,
            <>सौरमास <b>{china.bsMonth}</b> दिनगता <b>{china.bsDay}</b> गते <b>{china.vara}</b> वासरे</>,
            <>(रात्रौ गत घटी <b>{china.ratrau ? `${china.ratrau.ghati} पला ${china.ratrau.pala}` : "—"}</b>) प्रातोदया इष्टकाल घटी <b>{china.pratodaya.ghati}</b> पला <b>{china.pratodaya.pala}</b></>,
            <><b>{hi ? (china.dayBirth ? "दिन" : "रात") : china.dayBirth ? "दिनको" : "राती"}</b> <b>{china.clock}</b> {hi ? "बजे" : "बजे"}</>,
            cheenaLagnaLine(china),
            cheenaTithiLine({ lunarMonth: china.lunarMonth, paksha: china.udayaPaksha, tithiNumber: china.udayaTithi, tithiName: china.udayaTithiName, end: china.tithiEnd, choice: china.tithiChoice, birthNumber: china.tithi, birthName: china.birthTithi }),
            cheenaNakshatraLine({ name: china.udayaNakshatra, end: china.nakshatraEnd, choice: china.nakChoice, birthName: china.birthNakshatra }),
            cheenaBhuktaLine({ name: china.birthNakshatra, bhukta: china.bhuktaParts, bhogya: china.bhogyaParts, bhabhoga: china.bhabhogaParts }),
            cheenaYogaLine({ name: china.udayaYoga, end: china.yogaEnd, choice: china.yogaChoice, birthName: china.birthYoga }),
            cheenaKaranaLine({ name: china.udayaKarana, end: china.karanaEnd, choice: china.karanaChoice, birthName: china.birthKarana }),
            <>श्री सूर्ये <b>{china.ayana}</b> ऋतौ <b>{china.ritu}</b></>,
            <>दिनमान <b>{china.dinaman}</b> रात्रीप्रमाण <b>{china.ratriman}</b> अहोरात्र घटी ६० पला ००</>,
            cheenaRashiLine(china),
            <>श्रीमत् <b>{china.country}</b> देशे <b>{china.place}</b> ग्रामस्थाने जन्म</>,
            <>श्री पिता नाम <b>{shownFather || blank}</b> माता नाम <b>{shownMother || blank}</b></>,
            <>सो नक्षत्रे चरणे <b>{china.pada}</b> नाम <b>{nameLine}</b></>,
          ] : [
            <>Shri Shalivahana Shaka <b>{china.shakaEn}</b> · Shri Vikramaditya Samvat <b>{china.bsYearEn}</b></>,
            <>Solar month <b>{china.bsMonthEn}</b> · Lunar month <b>{china.lunarMonthEn}</b> · Weekday <b>{china.varaEn}</b></>,
            <>Birth time <b>{china.clockEn}</b> · {china.dayBirth ? "Day birth" : "Night birth"} · Pratodaya ishtakala <b>{china.pratodayaEn.ghati}</b> ghati <b>{china.pratodayaEn.pala}</b> pala</>,
            ...(china.ratrauEn ? [<>Night elapsed <b>{china.ratrauEn.ghati}</b> ghati <b>{china.ratrauEn.pala}</b> pala</>] : []),
            <>Lagna <b>{china.lagnaEn}</b> <b>{china.lagnaDegreeEn}</b> · Navamsha <b>{china.navamshaEn}</b> · Drekkana <b>{china.drekkanaEn}</b> · Hora <b>{china.horaEn}</b></>,
            <>Paksha <b>{china.udayaPakshaEn}</b> · {cheenaEnglishAngaLine({ label: "Tithi", number: china.udayaTithiEn, name: china.udayaTithiNameEn, end: china.tithiEnd, choice: china.tithiChoice, birthNumber: china.tithiEn, birthName: china.birthTithiEn })}</>,
            <>{cheenaEnglishAngaLine({ label: "Nakshatra", number: cheenaNumber(CHEENA_NAKSHATRA, china.udayaNakshatra).latin, name: china.udayaNakshatraEn, end: china.nakshatraEnd, choice: china.nakChoice, birthNumber: cheenaNumber(CHEENA_NAKSHATRA, china.birthNakshatra).latin, birthName: china.birthNakshatraEn })} · pada <b>{china.padaEn}</b></>,
            <>{china.birthNakshatraEn} nakshatra elapsed <b>{china.bhuktaEn}</b> · remaining <b>{china.bhogyaEn}</b> · full span <b>{china.bhabhogaEn}</b></>,
            cheenaEnglishAngaLine({ label: "Yoga", number: cheenaNumber(CHEENA_YOGA, china.udayaYoga).latin, name: china.udayaYogaEn, end: china.yogaEnd, choice: china.yogaChoice, birthNumber: cheenaNumber(CHEENA_YOGA, china.birthYoga).latin, birthName: china.birthYogaEn }),
            cheenaEnglishAngaLine({ label: "Karana", number: cheenaKarana(china.udayaKarana).latin, name: china.udayaKaranaEn, end: china.karanaEnd, choice: china.karanaChoice, birthNumber: cheenaKarana(china.birthKarana).latin, birthName: china.birthKaranaEn }),
            <>Ayana <b>{china.ayanaEn}</b> · Season <b>{china.rituEn}</b></>,
            <>Dinaman <b>{china.dinamanEn}</b> · Ratriman <b>{china.ratrimanEn}</b></>,
            <>Moon rashi <b>{china.moonRashiEn}</b> · Varna <b>{china.varnaEn}</b> · Yoni <b>{china.yoniEn}</b> · Vaira <b>{china.vairaEn}</b> · Gana <b>{china.ganaEn}</b> · Nadi <b>{china.nadiEn}</b></>,
            <>Birth place <b>{china.placeEn}</b>, <b>{china.countryEn}</b></>,
            <>Father <b>{shownFather || blank}</b> · Mother <b>{shownMother || blank}</b></>,
            <>Namakshar / Name <b>{nameLine}</b></>,
          ]).map((line, index) => (
            <Fragment key={index}>
              {index > 0 ? " " : null}
              {paintCheenaValues(line, cheenaValueNames(china, lang))}
            </Fragment>
          ))}
        </p>
        </CheenaNumbers>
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
                <td key={`${graha.id}-rashi`}><b><CheenaNumbers>{ne ? graha.rashi : graha.rashiEn}</CheenaNumbers></b></td>
              ))}
            </tr>
            <tr>
              <th scope="row">{ne ? "अंश" : "Amsha"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-amsha`}><CheenaNumbers>{ne ? graha.degree : graha.degreeEn}</CheenaNumbers></td>
              ))}
            </tr>
            <tr>
              <th scope="row">{ne ? "कला" : "Kala"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-kala`}><CheenaNumbers>{ne ? graha.minute : graha.minuteEn}</CheenaNumbers></td>
              ))}
            </tr>
            <tr>
              <th scope="row">{ne ? "विकला" : "Vikala"}</th>
              {china.grahas.map((graha) => (
                <td key={`${graha.id}-vikala`}><CheenaNumbers>{ne ? graha.second : graha.secondEn}</CheenaNumbers></td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="china-rule" />
      <div className="china-charts">
        <LotusChart title={ne ? "लग्न" : "Lagna"} houses={china.lagnaChart} lang={lang} />
        <LotusChart title={ne ? "राशि" : "Rashi"} houses={china.moonChart} lang={lang} />
        <LotusChart title={ne ? "द्रेष्काण कुण्डली" : "Drekkana"} houses={china.drekkanaChart} lang={lang} />
        <LotusChart title={ne ? "अंश (नवांश) कुण्डली" : "Navamsha"} houses={china.navamshaChart} lang={lang} />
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
        <div className="china-dasha-line" />
        <VimshottariPeriodTable periods={china.vimshottariPeriods} lang={lang} />
      </DashaSection>
      {sample ? null : <ApprovalBanner lang={lang} placement="print" />}
      <PremiumPrintSignature lang={lang} show={signed && !sample} />
    </article>
  );
}
