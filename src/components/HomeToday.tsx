import Link from "next/link";
import { ekadashiForYear } from "@/lib/jyotish/ekadashi";
import { hindiFestival } from "@/lib/jyotish/hindi-festivals";
import { festivalsForYear } from "@/lib/jyotish/major-festivals";
import { panchangForDay } from "@/lib/jyotish/panchang";
import { AD_TABLE_END, AD_TABLE_START } from "@/lib/patro-day";
import { placeLabel, type Place } from "@/lib/places";
import type { Lang } from "@/lib/site";

function upcomingFestival(place: Place, today: string, lang: Lang) {
  const year = Number(today.slice(0, 4));
  const start = today < AD_TABLE_START ? AD_TABLE_START : today;
  const end = `${year + 1}-12-31` > AD_TABLE_END ? AD_TABLE_END : `${year + 1}-12-31`;
  const row = festivalsForYear(place, start, end).find((item) => item.day >= today);
  if (!row) return null;
  const name = lang === "hi" ? hindiFestival(row.nameNe) : lang === "ne" ? row.nameNe : row.nameEn;
  return { day: row.day, name };
}

function upcomingEkadashi(place: Place, today: string, lang: Lang) {
  const year = Number(today.slice(0, 4));
  const start = today < AD_TABLE_START ? AD_TABLE_START : today;
  const end = `${year + 1}-12-31` > AD_TABLE_END ? AD_TABLE_END : `${year + 1}-12-31`;
  const row = ekadashiForYear(place, start, end).find((item) => item.day >= today);
  if (!row) return null;
  const name = lang === "hi" ? hindiFestival(row.nameNe) : lang === "ne" ? row.nameNe : row.nameEn;
  return { day: row.day, name };
}

export function HomeToday({ lang, place, day }: { lang: Lang; place: Place; day: string }) {
  const panchang = panchangForDay(day, place);
  const festival = upcomingFestival(place, day, lang);
  const ekadashi = upcomingEkadashi(place, day, lang);
  const ne = lang !== "en";
  const hi = lang === "hi";
  return (
    <section className="shell home-today" aria-labelledby="home-today-title">
      <div className="card home-today-card">
        <h2 id="home-today-title">{hi ? "आज" : ne ? "आज" : "Today"}</h2>
        <p className="home-today-place">
          {placeLabel(place, lang)} · {place.timeZone}
        </p>
        <dl>
          <div>
            <dt>{hi ? "तिथि" : ne ? "तिथि" : "Tithi"}</dt>
            <dd>{lang === "en" ? panchang.tithiEn : panchang.tithiNe}</dd>
          </div>
          <div>
            <dt>{hi ? "नक्षत्र" : ne ? "नक्षत्र" : "Nakshatra"}</dt>
            <dd>{lang === "en" ? panchang.nakshatraEn : panchang.nakshatraNe}</dd>
          </div>
          <div>
            <dt>{hi ? "सूर्योदय" : ne ? "सूर्योदय" : "Sunrise"}</dt>
            <dd>{panchang.sunriseNpt}</dd>
          </div>
          <div>
            <dt>{hi ? "सूर्यास्त" : ne ? "सूर्यास्त" : "Sunset"}</dt>
            <dd>{panchang.sunsetLocal}</dd>
          </div>
          <div>
            <dt>{hi ? "अगला पर्व" : ne ? "अर्को चाड" : "Upcoming festival"}</dt>
            <dd>
              {festival ? (
                <Link href={`/patro?day=${festival.day}`}>
                  {festival.name} · {festival.day}
                </Link>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div>
            <dt>{hi ? "अगली एकादशी" : ne ? "अर्को एकादशी" : "Upcoming Ekadashi"}</dt>
            <dd>
              {ekadashi ? (
                <Link href={`/ekadashi`}>
                  {ekadashi.name} · {ekadashi.day}
                </Link>
              ) : (
                "—"
              )}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
