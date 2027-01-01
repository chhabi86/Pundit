"use client";

import { GRAHA_EN, GRAHA_NE } from "@/lib/jyotish/constants";
import { adToBs, formatBs } from "@/lib/jyotish/sambat";
import { RASHIS } from "@/lib/rashis";
import type { Lang } from "@/lib/site";

type Period = { lord: string; start: string; end: string };
type TimelineRow = Period & { antardashas: Period[] };
type Gochar = {
  asOf: string;
  grahas: { id: string; sign: string; signNe: string; degree: number; houseFromLagna: number; houseFromMoon: number; retrograde: boolean }[];
  sadeSati: "rising" | "peak" | "setting" | null;
  dhaiya: boolean;
};

const COPY = {
  en: {
    dasha: "Vimshottari antardasha",
    pratyantar: "Current pratyantar",
    gochar: "Today's gochar",
    graha: "Graha",
    rashi: "Rashi",
    lagnaHouse: "House from lagna",
    moonHouse: "House from Moon",
    retro: "Retrograde",
    direct: "Direct",
    sade: "Sade Sati",
    none: "Not active",
    rising: "Rising phase",
    peak: "Peak phase",
    setting: "Setting phase",
    dhaiya: "Dhaiya",
    active: "Active",
  },
  ne: {
    dasha: "विंशोत्तरी अन्तरदशा",
    pratyantar: "हालको प्रत्यन्तर",
    gochar: "आजको गोचर",
    graha: "ग्रह",
    rashi: "राशि",
    lagnaHouse: "लग्नबाट भाव",
    moonHouse: "चन्द्रबाट भाव",
    retro: "वक्री",
    direct: "मार्गी",
    sade: "साढेसाती",
    none: "छैन",
    rising: "उदय चरण",
    peak: "मध्य चरण",
    setting: "अस्त चरण",
    dhaiya: "अढैया",
    active: "छ",
  },
  hi: {
    dasha: "विंशोत्तरी अंतर्दशा",
    pratyantar: "वर्तमान प्रत्यंतर",
    gochar: "आज का गोचर",
    graha: "ग्रह",
    rashi: "राशि",
    lagnaHouse: "लग्न से भाव",
    moonHouse: "चंद्र से भाव",
    retro: "वक्री",
    direct: "मार्गी",
    sade: "साढ़ेसाती",
    none: "नहीं",
    rising: "उदय चरण",
    peak: "मध्य चरण",
    setting: "अस्त चरण",
    dhaiya: "ढैया",
    active: "है",
  },
} as const;

function grahaName(id: string, lang: Lang) {
  return (lang === "en" ? GRAHA_EN[id] : GRAHA_NE[id]) ?? id;
}

function showDate(day: string, lang: Lang) {
  if (lang === "en") return day;
  try {
    return formatBs(adToBs(day), lang);
  } catch {
    const digits = day.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
    return lang === "hi" ? `${digits} ई.` : `${digits} ईस्वी`;
  }
}

function rashiName(sign: string, signNe: string, lang: Lang) {
  if (lang === "en") return RASHIS.find((rashi) => rashi.en === sign)?.en ?? sign;
  return signNe;
}

export function KundliDashaGochar({
  timeline,
  currentMahadasha,
  currentAntardasha,
  currentPratyantar,
  gochar,
  lang,
}: {
  timeline: TimelineRow[];
  currentMahadasha: Period;
  currentAntardasha: Period;
  currentPratyantar: Period;
  gochar: Gochar;
  lang: Lang;
}) {
  const t = COPY[lang];
  const digits = (value: string | number) => (lang === "en" ? String(value) : String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]));
  return (
    <div className="mt-6 grid gap-6">
      <section>
        <h3 className="font-serif text-2xl text-indigo">{t.dasha}</h3>
        <p className="mt-2 leading-7">
          {t.pratyantar}: {grahaName(currentPratyantar.lord, lang)}, {showDate(currentPratyantar.start, lang)} – {showDate(currentPratyantar.end, lang)}.
        </p>
        <div className="mt-3 grid gap-3">
          {timeline.map((maha) => {
            const mahaCurrent = maha.lord === currentMahadasha.lord && maha.start === currentMahadasha.start;
            return (
              <details key={`${maha.lord}-${maha.start}`} open={mahaCurrent} className={mahaCurrent ? "rounded-lg border border-indigo/40 p-3" : "rounded-lg border border-line p-3"}>
                <summary className={`cursor-pointer font-semibold ${mahaCurrent ? "text-indigo" : ""}`}>
                  {grahaName(maha.lord, lang)}: {showDate(maha.start, lang)} – {showDate(maha.end, lang)}
                </summary>
                <ul className="mt-2 grid gap-1 text-sm">
                  {maha.antardashas.map((antar) => {
                    const antarCurrent = mahaCurrent && antar.lord === currentAntardasha.lord && antar.start === currentAntardasha.start;
                    return (
                      <li key={`${antar.lord}-${antar.start}`} className={antarCurrent ? "font-semibold text-indigo" : ""}>
                        {grahaName(antar.lord, lang)}: {showDate(antar.start, lang)} – {showDate(antar.end, lang)}
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </div>
      </section>
      <section>
        <h3 className="font-serif text-2xl text-indigo">{t.gochar}</h3>
        <p className="mt-2 text-sm text-muted">{showDate(gochar.asOf, lang)}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2">{t.graha}</th>
                <th>{t.rashi}</th>
                <th>{t.lagnaHouse}</th>
                <th>{t.moonHouse}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {gochar.grahas.map((graha) => (
                <tr key={graha.id} className="border-b border-line/70">
                  <td className="py-2">{grahaName(graha.id, lang)}</td>
                  <td>{rashiName(graha.sign, graha.signNe, lang)} {digits(graha.degree.toFixed(2))}°</td>
                  <td>{digits(graha.houseFromLagna)}</td>
                  <td>{digits(graha.houseFromMoon)}</td>
                  <td>{graha.retrograde ? t.retro : t.direct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 leading-7">
          {t.sade}: {gochar.sadeSati ? t[gochar.sadeSati] : t.none}. {t.dhaiya}: {gochar.dhaiya ? t.active : t.none}.
        </p>
      </section>
    </div>
  );
}
