"use client";

import type { ReactNode } from "react";
import type { buildChina } from "@/lib/jyotish/china";

type China = ReturnType<typeof buildChina>;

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

function LotusChart({ title, houses }: { title: string; houses: China["lagnaChart"] }) {
  return (
    <div className="china-chart">
      <p className="china-chart-title">{title}</p>
      <svg viewBox="0 0 200 200" role="img" aria-label={title}>
        <rect x="4" y="4" width="192" height="192" fill="#fbf6ea" stroke="#7a1f1f" strokeWidth="1.4" />
        <line x1="4" y1="4" x2="196" y2="196" stroke="#7a1f1f" strokeWidth="1" />
        <line x1="196" y1="4" x2="4" y2="196" stroke="#7a1f1f" strokeWidth="1" />
        <path d="M100 4 C128 36 128 64 100 100 C72 64 72 36 100 4 Z" fill="none" stroke="#1f4f78" strokeWidth="1.1" />
        <path d="M196 100 C164 128 136 128 100 100 C136 72 164 72 196 100 Z" fill="none" stroke="#1f4f78" strokeWidth="1.1" />
        <path d="M100 196 C72 164 72 136 100 100 C128 136 128 164 100 196 Z" fill="none" stroke="#1f4f78" strokeWidth="1.1" />
        <path d="M4 100 C36 72 64 72 100 100 C64 128 36 128 4 100 Z" fill="none" stroke="#1f4f78" strokeWidth="1.1" />
        {houses.map((house, index) => {
          const [x, y] = HOUSE_POS[index];
          return (
            <g key={`${title}-${index}`}>
              <text x={x} y={y - 6} textAnchor="middle" fontSize="9" fill="#7a1f1f">{house.rashi}</text>
              <text x={x} y={y + 7} textAnchor="middle" fontSize="8" fill="#1c1712">{house.planets.join(" ")}</text>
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
}: {
  china: China;
  childName: string;
  fatherName: string;
  motherName: string;
}) {
  const nameLine = childName.trim() ? `${china.syllable} ${childName.trim()}` : china.syllable;
  return (
    <article className="china-scroll" id="china-scroll">
      <div className="china-border" aria-hidden="true" />
      <header className="china-lotus">
        <svg viewBox="0 0 220 78" aria-hidden="true">
          <path d="M28 58 C70 50 150 50 192 58" fill="none" stroke="#1f6b4a" strokeWidth="2" />
          <path d="M78 56 C70 40 58 38 48 46 C62 48 70 54 78 56 Z" fill="#2f7f78" />
          <path d="M142 56 C150 40 162 38 172 46 C158 48 150 54 142 56 Z" fill="#2f7f78" />
          <path d="M110 18 C118 30 118 40 110 50 C102 40 102 30 110 18 Z" fill="#b4232c" />
          <path d="M110 50 C96 42 86 34 92 24 C100 32 106 40 110 50 Z" fill="#c4333c" />
          <path d="M110 50 C124 42 134 34 128 24 C120 32 114 40 110 50 Z" fill="#c4333c" />
          <path d="M110 50 C98 52 90 48 88 40 C98 44 104 48 110 50 Z" fill="#9d1d28" />
          <path d="M110 50 C122 52 130 48 132 40 C122 44 116 48 110 50 Z" fill="#9d1d28" />
          <circle cx="110" cy="40" r="4" fill="#f0c14b" />
        </svg>
        <div className="china-flourish" />
      </header>
      <h2>श्री गणेशाय नमः</h2>
      <p className="china-verse">गणेशमाद्यं प्रणम्य श्रीविघ्नराजं च सनातनम् । शङ्करोति इन्द्रादयो देवगणादि सर्वे पाया लिखोत निर्मल पत्रिकायाम् ॥</p>
      <div className="china-lines">
        <p>श्री शालिवाहनीय नृपवर शाके <b>{china.shaka}</b> श्री विक्रमादित्य राजेण श्री संवत् <b>{china.bsYear}</b> साल्</p>
        <p>सौरमानेन <b>{china.bsMonth}</b> मासे दिनगता <b>{china.bsDay}</b> गते <b>{china.vara}</b> वासरे</p>
        <p>(रात्रौ गत घटी <b>{china.ratrau ? `${china.ratrau.ghati} पला ${china.ratrau.pala}` : "—"}</b>) प्रातोदय इष्ट घटी <b>{china.pratodaya.ghati}</b> पला <b>{china.pratodaya.pala}</b></p>
        <p><b>{china.dayBirth ? "दिनको" : "राती"}</b> <b>{china.clock}</b> बजे</p>
        <p>लग्ने <b>{china.lagna}</b> अंशके <b>{china.lagnaDegree}</b> नवांशके <b>{china.navamsha}</b> द्रेष्काणे <b>{china.drekkana}</b> होरा <b>{china.hora}</b></p>
        <p>सौरात् चान्द्रेण मासे <b>{china.lunarMonth}</b> <b>{china.paksha}</b> पक्षे तिथौ <b>{china.tithi}</b> घटी <b>{china.tithiEnd.ghati}</b> पला <b>{china.tithiEnd.pala}</b> तस्य पर <b>{china.nextTithi}</b></p>
        <p>नक्षत्रे <b>{china.nakshatra}</b> घटी <b>{china.nakshatraEnd.ghati}</b> पला <b>{china.nakshatraEnd.pala}</b> तस्या पर <b>{china.nextNakshatra}</b></p>
        <p>सो नक्षत्र भुक्त <b>{china.bhukta}</b> भोग्या <b>{china.bhogya}</b> भभोग <b>{china.bhabhoga}</b></p>
        <p>योगे <b>{china.yoga}</b> घटी <b>{china.yogaEnd.ghati}</b> पला <b>{china.yogaEnd.pala}</b> तस्या पर <b>{china.nextYoga}</b></p>
        <p>करणे <b>{china.karana}</b> घटी <b>{china.karanaEnd.ghati}</b> पला <b>{china.karanaEnd.pala}</b> तस्या पर <b>{china.nextKarana}</b></p>
        <p>श्री सूर्ये <b>{china.ayana}</b> ऋतौ <b>{china.ritu}</b></p>
        <p>दिनमान <b>{china.dinaman}</b> रात्रीप्रमाण <b>{china.ratriman}</b> अहोरात्र घटी ६० पला ००</p>
        <p>राशौ <b>{china.moonRashi}</b> राशौ वर्ण <b>{china.varna}</b> योने <b>{china.yoni}</b> वैर <b>{china.vaira}</b> गण <b>{china.gana}</b> नाडी <b>{china.nadi}</b></p>
        <p>श्रीमत् <b>{china.country}</b> देशे <b>{china.place}</b> ग्रामस्थाने जन्म</p>
        <p>श्री पिता नाम <b>{fatherName.trim() || "______"}</b> माता नाम <b>{motherName.trim() || "______"}</b></p>
        <p>सो नक्षत्रे चरणे <b>{china.pada}</b> नाम <b>{nameLine}</b></p>
        <p>बालक दीर्घायु तारिक् <b>{china.birthDate}</b></p>
      </div>
      <div className="china-rule" />
      <h3>ग्रह स्पष्ट</h3>
      <div className="china-rule" />
      <div className="china-graha">
        {china.grahas.map((graha) => (
          <div key={graha.short}>
            <strong>{graha.short}</strong>
            <span>{graha.rashi}</span>
            <span>{graha.degree}°</span>
            <span>{graha.minute}′</span>
            {graha.retro ? <span>व</span> : null}
          </div>
        ))}
      </div>
      <div className="china-rule" />
      <div className="china-charts">
        <LotusChart title="लग्न" houses={china.lagnaChart} />
        <LotusChart title="रासी" houses={china.moonChart} />
      </div>
      <DashaSection title="त्रिभागी दशा">
        <DashaTable
          title="त्रिभागी सामान्य"
          labels={["", "वर्ष", "महिना", "जम्मा वर्ष", "जम्मा महिना"]}
          columns={china.tribhagiSamanya.map((row) => [row.short, row.years, row.months, row.totalYears, row.totalMonths])}
        />
        <div className="china-dasha-line" />
        <DashaTable
          title="त्रिभागी भुक्त"
          note={china.tribhagiBalance}
          labels={["", "वर्ष", "महिना", "जम्मा वर्ष", "जम्मा महिना", "संवत्"]}
          columns={china.tribhagiBhukta.map((row) => [row.short, row.years, row.months, row.totalYears, row.totalMonths, row.samvat])}
        />
      </DashaSection>
      <DashaSection title="योगिनी दशा">
        <DashaTable
          title="योगिनी सामान्य"
          labels={["", "वर्ष", "१ चक्र", "२ चक्र"]}
          columns={china.yoginiSamanya.map((row) => [row.short, row.years, row.cycle1, row.cycle2])}
        />
        <div className="china-dasha-line" />
        <DashaTable
          title="योगिनी भुक्त"
          note={china.yoginiBalance}
          labels={["", "वर्ष", "१ चक्र", "२ चक्र", "संवत्"]}
          columns={china.yoginiBhukta.map((row) => [row.short, row.years, row.cycle1, row.cycle2, row.samvat])}
        />
      </DashaSection>
      <DashaSection title="विंशोत्तरी दशा">
        <DashaTable
          title="विंशोत्तरी सामान्य"
          labels={["", "वर्ष", "जम्मा"]}
          columns={china.vimshottariSamanya.map((row) => [row.short, row.years, row.total])}
        />
      </DashaSection>
      <div className="china-border china-border-right" aria-hidden="true" />
    </article>
  );
}
