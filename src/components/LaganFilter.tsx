"use client";

import { useRouter } from "next/navigation";
import { LAGAN_RITES, riteName, type LaganRite } from "@/lib/lagan-rites";
import type { Lang } from "@/lib/site";

export function LaganFilter({
  lang,
  rite,
  selectedDate,
  year,
  month,
  extraQuery,
}: {
  lang: Lang;
  rite: LaganRite | "all";
  selectedDate: string;
  year: number;
  month: number;
  extraQuery: string;
}) {
  const router = useRouter();
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);

  const go = (nextRite: string, nextDate: string) => {
    const query = new URLSearchParams(extraQuery);
    if (lang === "en") {
      query.set("adYear", String(year));
      query.set("adMonth", String(month));
    } else {
      query.set("bsYear", String(year));
      query.set("bsMonth", String(month));
    }
    if (nextRite && nextRite !== "all") query.set("rite", nextRite);
    else query.delete("rite");
    if (nextDate) query.set("day", nextDate);
    else query.delete("day");
    router.push(`/lagan?${query.toString()}`);
  };

  return (
    <form
      className="lagan-filter"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        go(String(data.get("rite") || "all"), String(data.get("day") || ""));
      }}
    >
      <label>
        {tx("Ceremony", "साइत", "संस्कार")}
        <select name="rite" value={rite} onChange={(event) => go(event.target.value, selectedDate)}>
          <option value="all">{riteName("all", lang)}</option>
          {LAGAN_RITES.map((item) => (
            <option key={item} value={item}>{riteName(item, lang)}</option>
          ))}
        </select>
      </label>
      <label>
        {tx("Date", "मिति", "तिथि")}
        <input
          type="date"
          name="day"
          value={selectedDate}
          onChange={(event) => go(rite, event.target.value)}
        />
      </label>
      {selectedDate ? (
        <button className="btn btn-ghost" type="button" onClick={() => go(rite, "")}>
          {tx("Any date", "कुनै पनि मिति", "कोई भी तिथि")}
        </button>
      ) : null}
    </form>
  );
}
