"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/site";

export function FestivalYearSelect({
  lang,
  year,
  years,
}: {
  lang: Lang;
  year: number;
  years: number[];
}) {
  const router = useRouter();
  const ne = lang !== "en";
  const hi = lang === "hi";
  const param = ne ? "bsYear" : "adYear";
  const digits = (value: number) => (ne ? String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : String(value));
  const go = (next: number) => {
    const safe = Math.min(years[years.length - 1], Math.max(years[0], next));
    router.push(`/festivals?${param}=${safe}`);
  };
  return (
    <div className="festival-years">
      <button type="button" className="btn" onClick={() => go(year - 1)}>{hi ? "पिछला वर्ष" : ne ? "अघिल्लो वर्ष" : "Previous year"}</button>
      <label className="festival-year-field">
        <span>{ne ? "वर्ष" : "Year"}</span>
        <select value={year} onChange={(event) => go(Number(event.target.value))}>
          {years.map((item) => (
            <option key={item} value={item}>{digits(item)}</option>
          ))}
        </select>
      </label>
      <button type="button" className="btn" onClick={() => go(year + 1)}>{hi ? "अगला वर्ष" : ne ? "अर्को वर्ष" : "Next year"}</button>
    </div>
  );
}
