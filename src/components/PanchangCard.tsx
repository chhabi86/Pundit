import type { Lang } from "@/lib/site";
import { t } from "@/lib/i18n";
import type { Panchang } from "@/lib/jyotish/panchang";

export function PanchangCard({
  panchang,
  lang,
  placeName,
}: {
  panchang: Panchang;
  lang: Lang;
  placeName: string;
}) {
  const ne = lang === "ne";
  const ghadi = (value: string) => (ne ? value.replace("ghadi", "घडी").replace("pala", "पला") : value);
  const dinaman = ne ? panchang.dinaman.replace(" h ", " घण्टा ").replace(" min", " मिनेट") : panchang.dinaman;
  const rows: [string, string][] = [
    [t(lang, "bsDate"), ne ? panchang.bsNe : panchang.bsEn],
    [t(lang, "vara"), ne ? panchang.varaNe : panchang.varaEn],
    [t(lang, "nepalSambat"), ne ? panchang.nepalSambatNe : panchang.nepalSambatEn],
    [t(lang, "shaka"), ne ? panchang.shakaNe : panchang.shakaEn],
    [t(lang, "lunarMonth"), ne ? panchang.lunarMonthNe : panchang.lunarMonthEn],
    [t(lang, "paksha"), ne ? panchang.pakshaNe : panchang.pakshaEn],
    [
      t(lang, "tithi"),
      `${ne ? panchang.tithiNe : panchang.tithiEn} · ${t(lang, "ends")} ${panchang.tithiEndsNpt} · ${ghadi(panchang.tithiEndsGhadi)}`,
    ],
    [
      t(lang, "nakshatra"),
      `${ne ? panchang.nakshatraNe : panchang.nakshatraEn}, ${t(lang, "pada")} ${panchang.nakshatraPada} · ${t(lang, "ends")} ${panchang.nakshatraEndsNpt} · ${ghadi(panchang.nakshatraEndsGhadi)}`,
    ],
    [t(lang, "yoga"), `${ne ? panchang.yogaNe : panchang.yogaEn} · ${t(lang, "ends")} ${panchang.yogaEndsNpt} · ${ghadi(panchang.yogaEndsGhadi)}`],
    [t(lang, "karana"), `${ne ? panchang.karanaNe : panchang.karanaEn} · ${t(lang, "ends")} ${panchang.karanaEndsNpt} · ${ghadi(panchang.karanaEndsGhadi)}`],
    [
      t(lang, "moonRashi"),
      `${ne ? panchang.moonRashiNe : `${panchang.moonRashiRoman} · ${panchang.moonRashiEn}`} · ${t(lang, "ends")} ${panchang.moonRashiEndsNpt} · ${ghadi(panchang.moonRashiEndsGhadi)}`,
    ],
    [t(lang, "sunRashi"), ne ? panchang.sunRashiNe : panchang.sunRashiEn],
    [t(lang, "namakshar"), ne ? panchang.moonNamaksharNe || panchang.moonNamakshar : panchang.moonNamakshar],
    [t(lang, "sunrise"), panchang.sunriseNpt],
    [t(lang, "sunset"), panchang.sunsetLocal],
    [t(lang, "dinaman"), dinaman],
    [t(lang, "moonrise"), panchang.moonriseLocal],
    [t(lang, "moonset"), panchang.moonsetLocal],
    [t(lang, "ayanamsa"), `${panchang.ayanamsa.toFixed(4)}°`],
    [t(lang, "rahuKalam"), panchang.rahuEn],
    [t(lang, "yamaganda"), panchang.yamagandaEn],
    [t(lang, "gulika"), panchang.gulikaEn],
    [t(lang, "abhijit"), panchang.abhijitEn],
    [
      t(lang, "festivals"),
      (ne ? panchang.festivalsNe : panchang.festivalsEn).join(", ") || t(lang, "noFestival"),
    ],
  ];

  return (
    <section className="card mt-8 p-5">
      <h2 className="font-serif text-3xl text-indigo">
        {t(lang, "panchangTitle")} · {placeName}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted">{t(lang, "panchangLead")}</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-indigo">{label}</dt>
            <dd className="leading-6">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-5 font-serif text-2xl text-indigo">{t(lang, "grahaTitle")}</h3>
      <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
        {panchang.grahas.map((graha) => (
          <li key={graha.id}>
            {ne ? graha.nameNe : graha.nameEn}: {ne ? graha.rashiNe : graha.rashiEn} {graha.degree.toFixed(2)}°
            {graha.retrograde ? ` · ${t(lang, "retrograde")}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
