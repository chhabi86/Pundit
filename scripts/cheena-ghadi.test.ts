import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import {
  cheenaBhuktaLine,
  cheenaKaranaLine,
  cheenaNakshatraLine,
  cheenaTithiLine,
  cheenaYogaLine,
} from "../src/lib/jyotish/cheena-lines";
import { ghadiPala, ghadiPalaFromTotal, roundedGhadiPala } from "../src/lib/jyotish/panchang";
import { panchangForDay } from "../src/lib/jyotish/panchang";

function chinaFor(placeId: string, date: string, time: string) {
  const birth = birthPlaceFromId(placeId, date, time);
  assert.ok(birth);
  const chart = computeKundli({
    date,
    time,
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  });
  assert.ok(chart.china);
  return { china: chart.china, place: birth.place };
}

function angaLines(china: ReturnType<typeof chinaFor>["china"]) {
  return [
    cheenaTithiLine({
      lunarMonth: china.lunarMonth,
      paksha: china.udayaPaksha,
      tithiNumber: china.udayaTithi,
      tithiName: china.udayaTithiName,
      end: china.tithiEnd,
      choice: china.tithiChoice,
      birthNumber: china.tithi,
      birthName: china.birthTithi,
    }),
    cheenaNakshatraLine({
      name: china.udayaNakshatra,
      end: china.nakshatraEnd,
      choice: china.nakChoice,
      birthName: china.birthNakshatra,
    }),
    cheenaYogaLine({
      name: china.udayaYoga,
      end: china.yogaEnd,
      choice: china.yogaChoice,
      birthName: china.birthYoga,
    }),
    cheenaKaranaLine({
      name: china.udayaKarana,
      end: china.karanaEnd,
      choice: china.karanaChoice,
      birthName: china.birthKarana,
    }),
  ];
}

const DEVANAGARI = "०१२३४५६७८९";

function latinDigits(value: string) {
  return value.replace(/[०-९]/g, (digit) => String(DEVANAGARI.indexOf(digit)));
}

function assertAngaBounds(lines: string[]) {
  for (const line of lines) {
    const latin = latinDigits(line);
    for (const match of latin.matchAll(/घटी (\d+) पला (\d+)/g)) {
      assert.ok(Number(match[1]) <= 60, line);
      assert.ok(Number(match[2]) < 60, line);
    }
  }
}

test("pala carry never leaves a displayed pala of 60", () => {
  assert.deepEqual(roundedGhadiPala(59.6), { ghadi: 1, pala: 0 });
  assert.deepEqual(roundedGhadiPala(119.6), { ghadi: 2, pala: 0 });
  assert.deepEqual(ghadiPalaFromTotal(60), { ghadi: 1, pala: 0 });
  assert.deepEqual(ghadiPalaFromTotal(59.9), { ghadi: 0, pala: 59 });
  const sunrise = new Date("2026-10-02T11:00:00Z");
  const almost = new Date(sunrise.getTime() + 24 * 1000 - 1);
  assert.equal(ghadiPala(sunrise, almost).pala, 0);
  assert.ok(ghadiPala(sunrise, new Date(sunrise.getTime() + 59 * 24 * 1000)).pala < 60);
});

test("Pennsylvania day and night births keep anga ghadi on the birth-day patro", () => {
  const day = chinaFor("us-pa", "2026-10-02", "16:22");
  const night = chinaFor("us-pa", "2026-10-02", "23:30");
  const dayLines = angaLines(day.china);
  const nightLines = angaLines(night.china);
  assert.equal(dayLines[0], "चान्द्रमास आश्विन कृष्ण पक्षे तिथौ ७ सप्तमी तिथि घटी ३८ पला ३२ तस्य तिथौ");
  assert.equal(dayLines[1], "नक्षत्रे ५ मृगशिरा नक्षत्र घटी २५ पला ५० तस्य नक्षत्रे");
  assert.equal(nightLines[0], "चान्द्रमास आश्विन कृष्ण पक्षे तिथौ ७ सप्तमी तिथि घटी ३८ पला ३२ परतो ८ अष्टमी तिथौ जन्म");
  assert.equal(nightLines[1], "नक्षत्रे ५ मृगशिरा नक्षत्र घटी २५ पला ५० परतो ६ आर्द्रा नक्षत्रे जन्म");
  assertAngaBounds(dayLines);
  assertAngaBounds(nightLines);
  const patro = panchangForDay("2026-10-02", day.place);
  assert.equal(`${day.china.tithiEnd.ghati} ghadi ${day.china.tithiEnd.pala} pala`, patro.tithiEndsGhadi);
  assert.equal(`${night.china.nakshatraEnd.ghati} ghadi ${night.china.nakshatraEnd.pala} pala`, patro.nakshatraEndsGhadi);
  const bhukta = cheenaBhuktaLine({
    name: night.china.birthNakshatra,
    bhukta: night.china.bhuktaParts,
    bhogya: night.china.bhogyaParts,
    bhabhoga: night.china.bhabhogaParts,
  });
  assert.match(bhukta, /^आर्द्रा नक्षत्र भुक्त घटी /);
  assert.ok(night.china.bhuktaParts.pala < 60);
  assert.ok(night.china.bhogyaParts.pala < 60);
  assert.ok(night.china.bhabhogaParts.pala < 60);
});

test("after midnight and a Nepal night birth stay within 60 ghadi on the anga lines", () => {
  for (const [placeId, date, time] of [
    ["us-pa", "2026-10-03", "00:15"],
    ["us-pa", "2026-10-03", "02:30"],
    ["np-bagmati", "2026-10-02", "23:30"],
  ] as const) {
    const { china } = chinaFor(placeId, date, time);
    const lines = angaLines(china);
    assertAngaBounds(lines);
    for (const end of [china.tithiEnd, china.nakshatraEnd, china.yogaEnd, china.karanaEnd]) {
      assert.ok(end.ghati <= 60, `${placeId} ${date} ${time}`);
      assert.ok(end.pala < 60, `${placeId} ${date} ${time}`);
    }
    const html = renderToStaticMarkup(createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "ne" }));
    const text = html.replace(/<[^>]+>/g, "");
    for (const line of lines) assert.match(text, new RegExp(line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(text, /नक्षत्र भुक्त घटी/);
    assert.doesNotMatch(text, /पला ६०/);
  }
});

test("Patro ghadi-pala labels never show pala 60", () => {
  for (const [placeId, day] of [
    ["us-pa", "2026-10-02"],
    ["np-bagmati", "2026-10-02"],
  ] as const) {
    const birth = birthPlaceFromId(placeId, day, "12:00");
    assert.ok(birth);
    const patro = panchangForDay(day, birth.place);
    for (const label of [patro.tithiEndsGhadi, patro.nakshatraEndsGhadi, patro.yogaEndsGhadi, patro.karanaEndsGhadi, patro.moonRashiEndsGhadi]) {
      const match = label.match(/(\d+) ghadi (\d+) pala/);
      assert.ok(match, label);
      assert.ok(Number(match[2]) < 60, label);
    }
  }
});
