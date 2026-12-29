import React from "react";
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
  const clock = (value: string) => {
    const time = value.includes(",") ? value.split(",").pop()?.trim() ?? value : value;
    return ne ? time.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit) : time;
  };
  const sunLine = ne
    ? `सूर्योदय: ${clock(panchang.sunriseNpt)} · सूर्यास्त: ${clock(panchang.sunsetLocal)}`
    : `Sunrise (सूर्योदय): ${clock(panchang.sunriseNpt)} · Sunset (सूर्यास्त): ${clock(panchang.sunsetLocal)}`;
  return (
    <section className={`sunrise-grahas card ${compact ? "mb-3 p-3" : "mb-5 p-5"}`} aria-labelledby="sunrise-grahas-title">
      <h2 id="sunrise-grahas-title" className={`font-serif text-indigo ${compact ? "text-xl" : "text-3xl"}`}>
        {t(lang, "sunriseGrahaTitle")}
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted">
        {t(lang, "sunriseGrahaLead")} {ne ? panchang.sunriseNpt.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : panchang.sunriseNpt}
      </p>
      <p className="patro-sun-line mt-2 text-sm font-semibold leading-6 text-indigo">{sunLine}</p>
    </section>
  );
}
