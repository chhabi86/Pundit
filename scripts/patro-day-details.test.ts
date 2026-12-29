import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PanchangCard } from "../src/components/PanchangCard";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { patroDayExtras, rituForSunRashi } from "../src/lib/jyotish/patro-day-details";
import { placeById } from "../src/lib/places";

test("each sun rashi maps to the requested ritu", () => {
  const expected = [
    ["Vasanta", "वसन्त"],
    ["Grishma", "ग्रीष्म"],
    ["Grishma", "ग्रीष्म"],
    ["Varsha", "वर्षा"],
    ["Varsha", "वर्षा"],
    ["Sharad", "शरद"],
    ["Sharad", "शरद"],
    ["Hemanta", "हेमन्त"],
    ["Hemanta", "हेमन्त"],
    ["Shishira", "शिशिर"],
    ["Shishira", "शिशिर"],
    ["Vasanta", "वसन्त"],
  ];
  expected.forEach(([en, ne], rashi) => {
    assert.deepEqual(rituForSunRashi(rashi), { en, ne });
  });
  const home = placeById("np-bagmati");
  assert.equal(patroDayExtras("2027-01-15", home, panchangForDay("2027-01-15", home)).rituEn, "Shishira");
  assert.equal(patroDayExtras("2026-04-14", home, panchangForDay("2026-04-14", home)).rituEn, "Vasanta");
  assert.equal(patroDayExtras("2026-07-17", home, panchangForDay("2026-07-17", home)).rituEn, "Varsha");
});

test("Bhadra windows match Karana and Tithi to the minute in Ohio", () => {
  const place = placeById("etna-oh");
  const december = panchangForDay("2026-12-28", place);
  const decemberExtras = patroDayExtras("2026-12-28", place, december);
  assert.equal(december.tithiEndsNpt, "29/12/2026, 02:55");
  assert.match(decemberExtras.bhadraEn.join(" "), /29\/12\/2026, 02:55/);
  assert.doesNotMatch(decemberExtras.bhadraEn.join(" "), /03:01/);

  const february = panchangForDay("2027-02-10", place);
  const februaryExtras = patroDayExtras("2027-02-10", place, february);
  assert.equal(february.karanaEn, "Vishti");
  assert.equal(february.karanaEndsNpt, "10/02/2027, 16:34");
  assert.match(februaryExtras.bhadraEn.join(" "), /10\/02\/2027, 16:34/);
  assert.doesNotMatch(februaryExtras.bhadraEn.join(" "), /16:40/);
});

test("California daytime Vishti windows stay on the patro", () => {
  const place = placeById("us-ca");
  const january18 = panchangForDay("2027-01-18", place);
  const january18Extras = patroDayExtras("2027-01-18", place, january18);
  assert.equal(january18.karanaEn, "Vanija");
  assert.equal(january18.karanaEndsNpt, "18/01/2027, 07:42");
  assert.ok(january18Extras.bhadraEn.length >= 1);
  assert.match(january18Extras.bhadraEn.join(" "), /18\/01\/2027, 07:42/);

  const january21 = panchangForDay("2027-01-21", place);
  const january21Extras = patroDayExtras("2027-01-21", place, january21);
  assert.equal(january21.karanaEn, "Vanija");
  assert.equal(january21.karanaEndsNpt, "21/01/2027, 08:00");
  assert.ok(january21Extras.bhadraEn.length >= 1);
  assert.match(january21Extras.bhadraEn.join(" "), /21\/01\/2027, 08:00/);
});

test("patro day panel has one Vikram row and no bottom sunrise card", () => {
  const place = placeById("etna-oh");
  const day = "2026-12-28";
  const panchang = panchangForDay(day, place);
  const extras = patroDayExtras(day, place, panchang);
  const nepali = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "ne",
    placeName: "ओहायो",
    extras,
    showGrahas: false,
  }));
  assert.equal((nepali.match(/विक्रम संवत्/g) ?? []).length, 1);
  assert.doesNotMatch(nepali, /Graha positions at sunrise|सूर्योदयको ग्रहस्थिति|Sunrise Planetary Positions/);
  assert.match(nepali, /नेपाल संवत्|Nepal Sambat/);
  assert.match(nepali, /शक संवत्|Shaka/);

  const source = readFileSync(new URL("../src/components/PatroCalendar.tsx", import.meta.url), "utf8");
  assert.match(source, /showGrahas=\{false\}/);
  assert.doesNotMatch(source, /basePath === "\/patro" \? <SunriseGrahas/);
  const patroCard = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "en",
    placeName: "Ohio",
    extras,
    showGrahas: false,
  }));
  assert.equal((patroCard.match(/Graha positions at sunrise/g) ?? []).length, 0);
  assert.equal((patroCard.match(/Sunrise Planetary Positions/g) ?? []).length, 0);
  assert.match(patroCard, /Brahma Muhurta/);
  assert.match(patroCard, /Ratriman/);
});

test("Nepali panchang card writes Bhadra windows with Devanagari digits", () => {
  const place = placeById("etna-oh");
  const day = "2026-12-29";
  const panchang = panchangForDay(day, place);
  const extras = patroDayExtras(day, place, panchang);
  assert.ok(extras.bhadraEn.length);
  const window = extras.bhadraEn.join("; ");
  const nepaliWindow = window.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
  const english = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "en",
    placeName: "Ohio",
    extras,
    showGrahas: false,
  }));
  const nepali = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "ne",
    placeName: "ओहायो",
    extras,
    showGrahas: false,
  }));
  assert.match(english, new RegExp(window.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(nepali, /भद्रा \/ विष्टि/);
  assert.match(nepali, new RegExp(nepaliWindow.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.doesNotMatch(nepali, /29\/12\/2026/);
  assert.match(nepali, /२९\/१२\/२०२६, ०७:५२ – २९\/१२\/२०२६, १४:२५/);
});

test("a sankranti day names the ingress and its local time", () => {
  const place = placeById("np-bagmati");
  const day = "2027-01-14";
  const extras = patroDayExtras(day, place, panchangForDay(day, place));
  assert.match(extras.sankrantiEn, /^Maghe Sankranti · \d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}$/);
  assert.match(extras.sankrantiNe, /^माघे संक्रान्ति · \d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}$/);
  const html = renderToStaticMarkup(createElement(PanchangCard, {
    panchang: panchangForDay(day, place),
    lang: "en",
    placeName: "Bagmati",
    extras,
  }));
  assert.match(html, /Maghe Sankranti · /);
});

test("home panchang includes the selected day's extras", () => {
  const source = readFileSync(new URL("../src/components/PatroCalendar.tsx", import.meta.url), "utf8");
  assert.match(source, /const extras = patroDayExtras\(day, place, selected\);/);
  assert.match(source, /extras=\{extras\}/);
  assert.match(source, /sait=\{sait\}/);
  const place = placeById("etna-oh");
  const day = "2026-12-28";
  const panchang = panchangForDay(day, place);
  const html = renderToStaticMarkup(createElement(PanchangCard, {
    panchang,
    lang: "en",
    placeName: "Ohio",
    extras: patroDayExtras(day, place, panchang),
    collapsible: true,
    defaultOpen: true,
  }));
  assert.match(html, /Brahma Muhurta/);
  assert.match(html, /Ritu/);
  assert.match(html, /Graha positions at sunrise/);
});
