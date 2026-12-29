"use client";

import { GRAHA_EN, GRAHA_NE } from "@/lib/jyotish/constants";
import { DASHA_PHALA } from "@/lib/jyotish/dasha-phala";
import { RASHIS } from "@/lib/rashis";
import { formatGregorian } from "@/lib/patro-day";
import { neDigits } from "@/lib/jyotish/sambat";
import type { Lang } from "@/lib/site";

type Report = NonNullable<ReturnType<typeof import("@/lib/jyotish/chart").computeKundli>["saral"]>;

function g(id: string, lang: Lang) {
  return (lang === "ne" ? GRAHA_NE[id] : GRAHA_EN[id]) ?? id;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="card p-4" open>
      <summary className="cursor-pointer font-serif text-2xl text-indigo">{title}</summary>
      <div className="mt-3 grid gap-2 text-sm leading-6">{children}</div>
    </details>
  );
}

export function KundliReport({ report, lang }: { report: Report; lang: Lang }) {
  const ne = lang !== "en";
  const num = (value: string | number) => (ne ? neDigits(value) : String(value));
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="grid gap-4">
      <Section title={ne ? "जन्म विवरण / इष्टघटी" : "Birth details / Ishta Ghati"}>
        <p>{ne ? report.bsNe : formatGregorian(report.ad)} · {ne ? "शक" : "Shaka"} {ne ? neDigits(report.shaka) : report.shaka} · {ne ? "कलियुग" : "Kaliyuga"} {ne ? neDigits(report.kaliyuga) : report.kaliyuga}</p>
        <p>{ne ? "अयन" : "Ayana"}: {ne ? report.ayana.ne : report.ayana.en}</p>
        <p>{ne ? "महिना राशि" : "Month rashi"}: {ne ? report.monthRashi.ne : report.monthRashi.en}</p>
        <p>{ne ? "दिनमान" : "Dinaman"}: {ne ? report.dinaman.textNe : report.dinaman.text}</p>
        <p>{ne ? "प्रातोदय इष्टघटी" : "Pratodaya Ishta Ghati"}: {ne ? report.pratodaya.textNe : report.pratodaya.text}</p>
        {report.ratrau ? <p>{ne ? "रात्रौ गतघटी" : "Ratrau Gata Ghati"}: {ne ? report.ratrau.textNe : report.ratrau.text}</p> : null}
        <p>{report.dayBirth ? (ne ? "दिनको जन्म" : "Day birth") : (ne ? "रातको जन्म" : "Night birth")}</p>
      </Section>

      <Section title={ne ? "नक्षत्र, चरण र होडा चक्र" : "Nakshatra, pada, and Hoda Chakra"}>
        <p>{ne ? report.nakshatra.ne : report.nakshatra.en} · {ne ? "चरण" : "Pada"} {ne ? neDigits(report.pada) : report.pada} · {ne ? "नामाक्षर" : "Namakshar"} {report.syllable}</p>
        <p>{ne ? "भुक्त" : "Bhukta"}: {ne ? report.bhukta.textNe : report.bhukta.text}</p>
        <p>{ne ? "भोग्य" : "Bhogya"}: {ne ? report.bhogya.textNe : report.bhogya.text}</p>
        <p>{ne ? "भभोग" : "Bhabhoga"}: {ne ? report.bhabhoga.textNe : report.bhabhoga.text}</p>
        <p>{ne ? "वर्ग" : "Varga"}: {ne ? report.varga.ne : report.varga.en}. {ne ? "आफ्नो वर्गबाट चौथो मित्र, पाँचौं शत्रु, बाँकी सम।" : "The 4th varga from one's own is a friend, the 5th is an enemy, and the rest are neutral."}</p>
        <p>{ne ? "१२ वर्षे लोहो" : "12-year Loho"}: {num(report.loho.join(", "))}</p>
      </Section>

      <Section title={ne ? "लग्न र वर्ग" : "Lagna and vargas"}>
        <p>{ne ? "लग्न नवांश" : "Lagna navamsha"}: {ne ? RASHIS[report.lagnaNavamsha].ne : RASHIS[report.lagnaNavamsha].en}</p>
        <p>{ne ? "द्रेष्काण" : "Drekkana"}: {num(report.lagnaDrekkana)} · {ne ? report.lagnaHora.ne : report.lagnaHora.en}</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2">{ne ? "ग्रह" : "Graha"}</th>
                <th>{ne ? "नवांश" : "Navamsha"}</th>
                <th>{ne ? "द्रेष्काण" : "Drekkana"}</th>
                <th>{ne ? "होरा" : "Hora"}</th>
              </tr>
            </thead>
            <tbody>
              {report.grahas.map((graha) => (
                <tr key={graha.id} className="border-b border-line/70">
                  <td className="py-2">{ne ? graha.nameNe : graha.nameEn}</td>
                  <td>{ne ? RASHIS[graha.navamsha].ne : RASHIS[graha.navamsha].en}</td>
                  <td>{num(graha.drekkana)}</td>
                  <td>{ne ? graha.hora.ne : graha.hora.en}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title={ne ? "ग्रह बल, वर्ग र जप" : "Planetary dignity, attributes, and japa"}>
        {report.grahas.map((graha) => (
          <p key={graha.id}>
            {ne ? graha.nameNe : graha.nameEn}: {ne ? graha.dignity.ne : graha.dignity.en}
            {graha.combust ? (ne ? " · अस्त" : " · Combust") : ""}
            {" · "}{graha.retrograde ? (ne ? "वक्री" : "Retrograde") : (ne ? "मार्गी" : "Direct")}
            {" · "}{graha.benefic ? (ne ? "शुभ" : "Benefic") : (ne ? "अशुभ" : "Malefic")}
            {" · "}{ne ? graha.gender.ne : graha.gender.en}
            {" · "}{ne ? graha.caste.ne : graha.caste.en}
            {" · "}{graha.direction}
          </p>
        ))}
        <p className="font-semibold text-indigo">{ne ? "जप संख्या" : "Japa counts"}</p>
        {report.japa.map((row) => (
          <p key={row.id}>{ne ? row.ne : row.en}: {num(row.count.toLocaleString("en-US"))}</p>
        ))}
        <p>{ne ? "केतुको जप कहिलेकाहीं राहुको आधा मानिन्छ।" : "Ketu japa is sometimes taken as half of Rahu."}</p>
      </Section>

      <Section title={ne ? "त्रिभागी, योगिनी र विंशोत्तरी" : "Tribhagi, Yogini, and Vimshottari dasha"}>
        <p>{ne ? "त्रिभागी शेष" : "Tribhagi balance"}: {num(report.tribBalance.toFixed(2))} {ne ? "वर्ष" : "years"}</p>
        {report.tribhagi.map((row) => (
          <p key={`${row.lord}-${row.start}`} className={row.lord === report.currentTrib.lord && row.start === report.currentTrib.start ? "font-semibold text-indigo" : ""}>
            {g(row.lord, lang)}: {num(row.start)} – {num(row.end)}. {ne ? DASHA_PHALA[row.lord].ne : DASHA_PHALA[row.lord].en}
          </p>
        ))}
        <p>{ne ? "योगिनी शेष" : "Yogini balance"}: {num(report.yogBalance.toFixed(2))} {ne ? "वर्ष" : "years"}</p>
        {report.yogini.map((row) => (
          <p key={`${row.id}-${row.start}`} className={row.start === report.currentYog.start ? "font-semibold text-indigo" : ""}>
            {ne ? row.ne : row.en} ({g(row.pair, lang)}): {num(row.start)} – {num(row.end)}. {ne ? DASHA_PHALA[row.pair].ne : DASHA_PHALA[row.pair].en}
          </p>
        ))}
        <p className="text-muted">{ne ? "विवाह समय योगिनीबाट हेरिन्छ। शुभ: मङ्गला, धान्या, भद्रिका, सिद्धा। अशुभ: पिङ्गला, भ्रामरी, उल्का, संकटा।" : "Marriage timing is checked from Yogini dasha. Favourable: Mangala, Dhanya, Bhadrika, Siddha. Unfavourable: Pingala, Bhramari, Ulka, Sankata."}</p>
        <p>{ne ? "विंशोत्तरी शेष" : "Vimshottari balance"}: {num(report.vimBalance.toFixed(2))} {ne ? "वर्ष" : "years"}</p>
        {report.vimshottari.map((row) => (
          <details key={`${row.lord}-${row.start}`} open={today >= row.start && today < row.end}>
            <summary className="cursor-pointer font-semibold text-indigo">{g(row.lord, lang)}: {num(row.start)} – {num(row.end)}</summary>
            <p>{ne ? DASHA_PHALA[row.lord].ne : DASHA_PHALA[row.lord].en}</p>
            {row.antardashas.map((antar) => (
              <p key={`${antar.lord}-${antar.start}`}>
                {g(antar.lord, lang)}: {num(antar.start)} – {num(antar.end)} ({ne ? `${num(antar.years)} वर्ष ${num(antar.months)} महिना ${num(antar.days)} दिन` : `${antar.years}y ${antar.months}m ${antar.days}d`})
              </p>
            ))}
          </details>
        ))}
      </Section>

      <Section title={ne ? "भाव र कुण्डली विचार" : "Bhavas and chart highlights"}>
        <p>{ne ? "लग्न वर्ण" : "Lagna caste"}: {ne ? report.lagnaCaste.ne : report.lagnaCaste.en} · {ne ? "चन्द्र राशि वर्ण" : "Moon-sign caste"}: {ne ? report.moonCaste.ne : report.moonCaste.en}</p>
        {report.bhavas.map((bhava, index) => (
          <p key={bhava.en}>
            {num(index + 1)}. {ne ? bhava.ne : bhava.en}: {ne ? bhava.aboutNe : bhava.aboutEn}
            {" "}{ne ? "स्वामी" : "Lord"} {g(bhava.lord, lang)}.
            {" "}{bhava.occupants.length ? bhava.occupants.map((id) => g(id, lang)).join(", ") : (ne ? "खाली" : "Empty")}.
          </p>
        ))}
        <p>{ne ? "बली निर्बली सबै हेरेर बताउनु। ग्रहको बल हेरेर भावफल तौल्नुपर्छ।" : "Weigh every result against the planet's strength. The book says to judge after seeing which planets are strong and which are weak."}</p>
        <p>{ne ? "केन्द्रमा शुभ ग्रह" : "Benefics in kendra"}: {report.highlights.beneficsInKendra.map((id) => g(id, lang)).join(", ") || (ne ? "छैन" : "none")}</p>
        <p>{ne ? "३, ६, ११ मा अशुभ" : "Malefics in 3, 6, 11"}: {report.highlights.maleficsUpachaya.map((id) => g(id, lang)).join(", ") || (ne ? "छैन" : "none")}</p>
        <p>{ne ? "स्वगृही" : "Own sign"} {num(report.highlights.ownCount)} · {ne ? "उच्च" : "Exalted"} {num(report.highlights.exaltCount)} · {ne ? "नीच" : "Debilitated"} {num(report.highlights.debilCount)} · {ne ? "अस्त" : "Combust"} {num(report.highlights.combustCount)}</p>
        <p>{ne ? "पाँचौं भाव स्वामी" : "5th lord"}: {g(report.highlights.fifthLord, lang)} · {ne ? "सातौं भाव स्वामी" : "7th lord"}: {g(report.highlights.seventhLord, lang)}</p>
        <p>{ne ? "आयु भाव स्वामी" : "Longevity lords"}: {num(8)} {g(report.highlights.eighthLord, lang)}, {num(12)} {g(report.highlights.twelfthLord, lang)}, {num(3)} {g(report.highlights.thirdLord, lang)}</p>
      </Section>

      <Section title={ne ? "दोष र गोचर" : "Birth dosha and current gochar"}>
        <p>{ne ? report.moola.ne : report.moola.en}</p>
        <p>
          {report.gochar.sadeSati
            ? (ne ? `साढेसाती: ${report.gochar.sadeSati === "rising" ? "उदय" : report.gochar.sadeSati === "peak" ? "मध्य" : "अस्त"} चरण` : `Sade Sati: ${report.gochar.sadeSati} phase`)
            : (ne ? "साढेसाती छैन" : "No Sade Sati")}
        </p>
        <p>{report.gochar.dhaiya ? (ne ? "अढैया शनि छ" : "Dhaiya Shani is active") : (ne ? "अढैया शनि छैन" : "No Dhaiya Shani")}</p>
        <p>{ne ? "जन्म चन्द्रबाट" : "From birth Moon"}: {ne ? "सूर्य" : "Sun"} {num(report.gochar.sunHouse)}, {ne ? "गुरु" : "Jupiter"} {num(report.gochar.guruHouse)}, {ne ? "चन्द्र" : "Moon"} {num(report.gochar.moonHouse)}, {ne ? "शनि" : "Saturn"} {num(report.gochar.shaniHouse)}</p>
      </Section>
    </div>
  );
}
