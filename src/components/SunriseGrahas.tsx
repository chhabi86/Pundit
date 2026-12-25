import { t } from "@/lib/i18n";
import type { Panchang } from "@/lib/jyotish/panchang";
import type { Lang } from "@/lib/site";

export function SunriseGrahas({
  panchang,
  lang,
  compact = false,
}: {
  panchang: Panchang;
  lang: Lang;
  compact?: boolean;
}) {
  const ne = lang === "ne";
  return (
    <section className={`sunrise-grahas card ${compact ? "mb-3 p-3" : "mb-5 p-5"}`} aria-labelledby="sunrise-grahas-title">
      <h2 id="sunrise-grahas-title" className={`font-serif text-indigo ${compact ? "text-xl" : "text-3xl"}`}>
        {t(lang, "sunriseGrahaTitle")}
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted">
        {t(lang, "sunriseGrahaLead")} {panchang.sunriseNpt}
      </p>
      <ul className={`mt-3 grid gap-1 ${compact ? "text-sm" : "text-base sm:grid-cols-2"}`}>
        {panchang.grahas.map((graha) => {
          const name = ne ? graha.nameNe : `${graha.nameEn} (${graha.nameNe})`;
          const rashi = ne ? graha.rashiNe : graha.rashiEn;
          const retro = graha.retrograde ? (ne ? " · वक्री" : " · Retrograde · वक्री") : "";
          return (
            <li key={graha.id} className="leading-6">
              {name}: {rashi} {graha.degree.toFixed(2)}°{retro}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
