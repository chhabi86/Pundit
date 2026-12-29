import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganMonth } from "../src/components/LaganMonth";
import { PanchangCard } from "../src/components/PanchangCard";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { patroDayExtras } from "../src/lib/jyotish/patro-day-details";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { readFileSync } from "node:fs";
import { monthSait } from "../src/lib/jyotish/jyotih-sara-sait";
import { bestMuhuratPerDay, monthMuhurat, type MuhuratRow } from "../src/lib/jyotish/lagan";
import { patroDayFromParams, selectedPatroDate } from "../src/lib/patro-day";
import { placeById } from "../src/lib/places";

test("Patro panchang does not link to the lagan page", () => {
  const place = placeById("etna-oh");
  const day = "2027-01-20";
  const panchang = panchangForDay(day, place);
  for (const lang of ["en", "ne"] as const) {
    const html = renderToStaticMarkup(createElement(PanchangCard, {
      panchang,
      lang,
      placeName: "Ohio",
      collapsible: true,
    }));
    assert.doesNotMatch(html, /\/lagan|See Lagan|View Lagan|लगन र साइत हेर्नुहोस्|patro-lagan-status/);
  }
});

test("Patro day details open under the calendar without the old fold", () => {
  const source = readFileSync(new URL("../src/components/PatroCalendar.tsx", import.meta.url), "utf8");
  assert.match(source, /id="patro-day-details"/);
  assert.doesNotMatch(source, /basePath === "\/patro" \? <SunriseGrahas/);
  assert.match(source, /basePath === "\/patro" \? null : <SunriseGrahas/);
  const place = placeById("etna-oh");
  const panchang = panchangForDay("2026-12-28", place);
  const english = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "en",
    placeName: "Ohio",
    extras: patroDayExtras("2026-12-28", place, panchang),
  }));
  assert.doesNotMatch(english, /panchang-fold/);
  assert.match(english, /December 28, 2026/);
  assert.match(english, /2083/);
  assert.doesNotMatch(english, /Vikram Samvat/);
  assert.match(english, /Brahma Muhurta/);
  assert.match(english, /Dishashool/);
  assert.match(english, /Ratriman/);
  assert.match(english, /Sunrise/);
  assert.match(english, /Sunset/);
  assert.match(english, /Tithi/);
  assert.match(english, /ghadi/);
  assert.match(english, /Nakshatra/);
  assert.match(english, /Yoga/);
  assert.match(english, /Karana/);
  assert.match(english, /Abhijit/);
  const nepali = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "ne",
    placeName: "ओहायो",
    extras: patroDayExtras("2026-12-28", place, panchang),
  }));
  assert.match(nepali, /2083|२०८३/);
  assert.match(nepali, /पुस|पौष|गते/);
});

test("patro day details follow the selected place timezone", () => {
  const day = "2026-12-28";
  const ohio = panchangForDay(day, placeById("etna-oh"));
  const bagmati = panchangForDay(day, placeById("np-bagmati"));
  assert.equal(ohio.timeZone, "America/New_York");
  assert.equal(bagmati.timeZone, "Asia/Kathmandu");
  assert.notEqual(ohio.sunriseNpt, bagmati.sunriseNpt);
  assert.notEqual(ohio.sunsetLocal, bagmati.sunsetLocal);
  assert.notEqual(ohio.tithiEndsNpt, bagmati.tithiEndsNpt);
  assert.notEqual(ohio.nakshatraEndsNpt, bagmati.nakshatraEndsNpt);
  assert.notEqual(ohio.abhijitEn, bagmati.abhijitEn);
  const ohioExtras = patroDayExtras(day, placeById("etna-oh"), ohio);
  const homeExtras = patroDayExtras(day, placeById("np-bagmati"), bagmati);
  assert.notEqual(ohioExtras.brahmaEn, homeExtras.brahmaEn);
  assert.notEqual(ohio.moonriseLocal, bagmati.moonriseLocal);
  assert.match(ohio.sunriseNpt, /2026/);
  assert.doesNotMatch(ohio.sunriseNpt, /Kathmandu/);
  const ohioCard = renderToStaticMarkup(createElement(PanchangCard, { panchang: ohio, lang: "en", placeName: "Ohio" }));
  const homeCard = renderToStaticMarkup(createElement(PanchangCard, { panchang: bagmati, lang: "en", placeName: "Bagmati" }));
  assert.match(ohioCard, new RegExp(ohio.sunriseNpt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(homeCard, new RegExp(bagmati.sunriseNpt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.notEqual(ohioCard, homeCard);
});

test("lagan page hides a muhurta section when that month has no dates", () => {
  const poush = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "ne", place: placeById("etna-oh"), day: bsToAd(2083, 9, 1) }),
  );
  assert.doesNotMatch(poush, /व्रतबन्धमुहूर्त|विवाहमुहूर्त/);
  assert.match(poush, /पास्नी/);
  assert.doesNotMatch(poush, /चूडाकर्म/);

  const magh = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "ne", place: placeById("etna-oh"), day: bsToAd(2083, 10, 1) }),
  );
  assert.match(magh, /व्रतबन्धमुहूर्त/);
  assert.match(magh, /विवाहमुहूर्त/);
  assert.doesNotMatch(magh, /गृहप्रवेश/);
  assert.doesNotMatch(magh, /पास्नी/);
  assert.doesNotMatch(magh, /चूडाकर्म/);

  const falgun = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "ne", place: placeById("etna-oh"), day: bsToAd(2083, 11, 1) }),
  );
  assert.match(falgun, /गृहप्रवेश/);
  assert.match(falgun, /चूडाकर्म/);
  assert.doesNotMatch(falgun, /कृष्ण द्वितीया|मुहूर्त-भास्कर/);
  const falgunEn = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "en", place: placeById("etna-oh"), day: bsToAd(2083, 11, 1) }),
  );
  assert.doesNotMatch(falgunEn, /Bratabandha keeps Krishna|community setting|Muhurta-Bhaskar/);
});

test("English lagan and patro labels stay on the Gregorian calendar", () => {
  const day = "2026-12-15";
  const lagan = renderToStaticMarkup(createElement(LaganMonth, { lang: "en", place: placeById("etna-oh"), day }));
  assert.match(lagan, /December 2026/);
  assert.match(lagan, /Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday/);
  assert.doesNotMatch(lagan, /<span>(Sun|Mon|Tue|Wed|Thu|Fri|Sat)<\/span>/);
  const laganNe = renderToStaticMarkup(createElement(LaganMonth, { lang: "ne", place: placeById("etna-oh"), day: bsToAd(2083, 9, 1) }));
  assert.match(laganNe, /आइतबार|सोमबार|मङ्गलबार|बुधबार|बिहीबार|शुक्रबार|शनिबार/);
  assert.doesNotMatch(laganNe, /<span>(आइत|सोम|मंगल|मङ्गल|बुध|बिही|शुक्र|शनि)<\/span>/);
  assert.doesNotMatch(lagan, /\b(Baisakh|Jestha|Ashadh|Shrawan|Ashwin|Kartik|Mangsir|Poush|Magh|Falgun|Chaitra|2083)\b/);
  const patro = renderToStaticMarkup(createElement(PanchangCard, { panchang: panchangForDay(day, placeById("etna-oh")), lang: "en", placeName: "Ohio", collapsible: true, defaultOpen: true }));
  assert.match(patro, /December 15, 2026/);
  assert.match(patro, /2083/);
  const nepali = renderToStaticMarkup(createElement(PanchangCard, { panchang: panchangForDay(day, placeById("etna-oh")), lang: "ne", placeName: "ओहायो", collapsible: true, defaultOpen: true }));
  assert.match(nepali, /मंसिर/);
  assert.match(nepali, /२०८३/);
  assert.doesNotMatch(nepali, /2083/);
});

test("selected patro date uses the full Nepali or Gregorian day", () => {
  assert.equal(selectedPatroDate("2026-12-28", "ne", "2083 पुस 13 गते", "सोमबार", 1), "२०८३ पुस १३ गते, सोमबार");
  assert.equal(selectedPatroDate("2026-12-28", "en", "2083 पुस 13 गते", "सोमबार", 1), "Monday, December 28, 2026");
});

test("English months stop at the last date in the Bikram Sambat table", () => {
  assert.equal(patroDayFromParams({ adYear: "2034", adMonth: "5" }, "2026-12-15"), "2026-12-15");
  assert.equal(patroDayFromParams({ day: "2034-04-14" }, "2026-12-15"), "2026-12-15");
  assert.equal(patroDayFromParams({ adYear: "2034", adMonth: "4" }, "2026-12-15"), "2034-04-01");
  assert.equal(patroDayFromParams({ adYear: "1943", adMonth: "4" }, "2026-12-15"), "1943-04-14");
  assert.equal(patroDayFromParams({ adYear: "1943", adMonth: "3" }, "2026-12-15"), "2026-12-15");
  const april = monthSait("2034-04-01", placeById("etna-oh"), { calendar: "ad" });
  assert.ok(april.griha.every((row) => row.ad <= "2034-04-13"));
});

test("ceremony sections keep their own top-border colours", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.patro-muhurat-grid section\.muhurta-brata \{ border-top-color: #9b1c31; \}/);
  assert.match(css, /\.patro-muhurat-grid section\.muhurta-bibaha \{ border-top-color: #c9972c; \}/);
  assert.match(css, /\.patro-muhurat-grid section\.muhurta-griha \{ border-top-color: #1e2952; \}/);
  assert.match(css, /\.patro-muhurat-grid section\.muhurta-pasni \{ border-top-color: #c2410c; \}/);
  assert.match(css, /\.patro-muhurat-grid section\.muhurta-chuda \{ border-top-color: #0f766e; \}/);
  assert.match(css, /\.patro-muhurat-grid section\.muhurta-shuddhi \{ border-top-color: #6d28d9; \}/);
});

test("dark surfaces keep a light keyboard focus outline", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /:focus-visible \{\s*outline: 2px solid #7a4b08;/);
  assert.match(css, /\.home-hero :focus-visible,[\s\S]*outline-color: #fff8ee;/);
  assert.match(css, /\.site-footer :focus-visible/);
  assert.doesNotMatch(css, /\.hero-card/);
  assert.doesNotMatch(css, /\.btn-primary:focus-visible/);
  assert.doesNotMatch(css, /\.skip-link:focus-visible/);
  assert.doesNotMatch(css, /\.nav-bilingual-link\.is-active:focus-visible/);
});

test("the lagan notice names Muhurta-Bhaskar and Jyotih Sara", () => {
  const page = readFileSync(new URL("../src/app/(public)/lagan/page.tsx", import.meta.url), "utf8");
  assert.match(page, /purely based on Muhurta-Bhaskar and Jyotih Sara/);
  assert.match(page, /"यस महिनाका मुख्य र प्रमाणित लगन तथा साइत हुन्/);
  assert.doesNotMatch(page, /यी यस महिनाका/);
  assert.match(page, /मुहूर्त-भास्कर र ज्योतिःसारः मा आधारित छन्/);
});

function sampleRow(partial: Partial<MuhuratRow> & Pick<MuhuratRow, "ad" | "start" | "grade">): MuhuratRow {
  return {
    bsMonth: 10,
    bsDay: 9,
    gregorian: "Jan 23",
    vara: 6,
    lagna: 8,
    end: "07:17",
    startAt: `${partial.ad}T${partial.start}:00.000Z`,
    endAt: `${partial.ad}T07:17:00.000Z`,
    tithi: 1,
    paksha: "shukla",
    nak: 1,
    ...partial,
  };
}

test("one day keeps the better sait window", () => {
  const kept = bestMuhuratPerDay([
    sampleRow({ ad: "2027-01-23", start: "02:51", end: "05:16", grade: "shubham", lagna: 8 }),
    sampleRow({ ad: "2027-01-23", start: "05:16", end: "07:17", grade: "shubham", lagna: 9 }),
    sampleRow({ ad: "2027-01-24", start: "10:00", end: "11:00", grade: "madhyam", lagna: 3 }),
    sampleRow({ ad: "2027-01-24", start: "02:00", end: "03:00", grade: "shubham", lagna: 4 }),
  ]);
  assert.equal(kept.length, 2);
  assert.equal(kept[0].start, "05:16");
  assert.equal(kept[1].grade, "shubham");
});

test("Magh 2083 ceremony lists show each date once", () => {
  const place = placeById("etna-oh");
  const day = bsToAd(2083, 10, 1);
  const month = monthMuhurat(day, place);
  assert.ok(month.bibaha.filter((row) => row.ad === "2027-01-23").length >= 2);
  for (const lang of ["ne", "en"] as const) {
    const html = renderToStaticMarkup(createElement(LaganMonth, { lang, place, day }));
    const sections = html.split("<section").slice(1);
    for (const section of sections) {
      const dates = [...section.matchAll(/href="\/patro\?day=([^"]+)"/g)].map((match) => match[1]);
      assert.equal(new Set(dates).size, dates.length, `${lang} duplicate dates`);
    }
    assert.match(html, /2027-01-23/);
    assert.equal((html.match(/href="\/patro\?day=2027-01-23"/g) ?? []).length >= 1, true);
  }
  const personalized = renderToStaticMarkup(createElement(LaganMonth, {
    lang: "en",
    place,
    day,
    personal: { bibaha: { brideFirst: false, groomFirst: false } },
  }));
  const bibaha = personalized.split("Bibaha Muhurat")[1]?.split("<section")[0] ?? "";
  const dates = [...bibaha.matchAll(/href="\/patro\?day=([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(dates).size, dates.length);
});
