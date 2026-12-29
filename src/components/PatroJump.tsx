"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/site";

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_NE = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function digits(value: number, lang: Lang) {
  const text = String(value);
  return lang === "en" ? text : text.replace(/\d/g, (digit) => NE_DIGITS[Number(digit)]);
}

export function PatroJump({
  lang,
  year,
  month,
  basePath,
  startYear,
  endYear,
  extraQuery = "",
}: {
  lang: Lang;
  year: number;
  month: number;
  basePath: string;
  startYear: number;
  endYear: number;
  extraQuery?: string;
}) {
  const router = useRouter();
  const months = lang === "hi" ? ["बैसाख", "जेठ", "आषाढ़", "सावन", "भादों", "आश्विन", "कार्तिक", "अगहन", "पूस", "माघ", "फाल्गुन", "चैत्र"] : lang === "ne" ? MONTHS_NE : MONTHS_EN;
  const firstMonth = lang === "en" && year === 1943 ? 4 : 1;
  const lastMonth = lang === "en" && year === 2034 ? 4 : 12;
  const go = (nextYear: number, nextMonth: number) => {
    const monthStart = lang === "en" && nextYear === 1943 ? 4 : 1;
    const monthLimit = lang === "en" && nextYear === 2034 ? 4 : 12;
    const safeMonth = Math.min(Math.max(nextMonth, monthStart), monthLimit);
    const query = lang === "en" ? `adYear=${nextYear}&adMonth=${safeMonth}` : `bsYear=${nextYear}&bsMonth=${safeMonth}`;
    router.push(`${basePath}?${query}${extraQuery ? `&${extraQuery}` : ""}`);
  };
  return (
    <div className="patro-jump">
      <label>
        {lang === "en" ? "Year" : "वर्ष"}
        <select value={year} onChange={(event) => go(Number(event.target.value), month)}>
          {Array.from({ length: endYear - startYear + 1 }, (_, index) => startYear + index).map((item) => (
            <option key={item} value={item}>
              {digits(item, lang)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {lang === "hi" ? "महीना" : lang === "ne" ? "महिना" : "Month"}
        <select value={month} onChange={(event) => go(year, Number(event.target.value))}>
          {months.slice(firstMonth - 1, lastMonth).map((name, index) => (
            <option key={name} value={firstMonth + index}>
              {name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
