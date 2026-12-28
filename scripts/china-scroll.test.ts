import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import { HODA_EN, HODA_NE } from "../src/lib/jyotish/saral-kundli";

function sampleChina() {
  const birth = birthPlaceFromId("np-bagmati", "1994-04-14", "06:30");
  assert.ok(birth);
  const chart = computeKundli({
    date: "1994-04-14",
    time: "06:30",
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  });
  assert.ok(chart.china);
  return chart.china;
}

test("traditional Cheena uses Mars short मौ and fills three dasha tables with dates", () => {
  const china = sampleChina();
  assert.equal(china.grahas.find((graha) => graha.id === "mangal")?.short, "मौ");
  assert.equal(china.grahas.length, 9);
  assert.equal(china.lagnaChart.length, 12);
  assert.equal(china.moonChart.length, 12);
  const lagnaStart = Number(china.lagnaChart[0].rashiNumber);
  const moonStart = Number(china.moonChart[0].rashiNumber);
  for (let index = 0; index < 12; index += 1) {
    const lagnaSign = ((lagnaStart - 1 + index) % 12) + 1;
    const moonSign = ((moonStart - 1 + index) % 12) + 1;
    assert.equal(china.lagnaChart[index].rashiNumber, String(lagnaSign));
    assert.equal(china.moonChart[index].rashiNumber, String(moonSign));
    assert.doesNotMatch(china.lagnaChart[index].rashi, /·/);
    assert.doesNotMatch(china.moonChart[index].rashi, /·/);
  }
  assert.equal(china.tribhagiBhukta.length, 9);
  assert.equal(china.yoginiBhukta.length, 8);
  assert.equal(china.vimshottariBhukta.length, 9);
  assert.match(china.tribhagiBhukta[0].endAd, /[A-Z][a-z]+ \d+, \d{4}/);
  assert.match(china.yoginiBhukta[0].endAd, /[A-Z][a-z]+ \d+, \d{4}/);
  assert.match(china.vimshottariBhukta[0].endAd, /[A-Z][a-z]+ \d+, \d{4}/);
  assert.match(china.tribhagiBhukta[0].endIso, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(china.yoginiBhukta[0].endIso, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(china.vimshottariBhukta[0].endIso, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(china.yoginiSamanya.some((row) => row.nameEn === "Mangala" || row.nameEn === "Pingala" || row.nameEn === "Sankata"));
  const pada = Number(china.padaEn) - 1;
  const nak = HODA_NE.findIndex((row) => row.includes(china.syllable as (typeof row)[number]));
  assert.ok(nak >= 0);
  assert.equal(china.syllable, HODA_NE[nak][pada]);
  assert.equal(china.syllableEn, HODA_EN[nak][pada]);
});

test("Cheena scroll renders the sample banner, lotus invocation, and bilingual dates", () => {
  const china = sampleChina();
  const nepali = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "ne", sample: true }),
  );
  const english = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "Asha", fatherName: "Ram", motherName: "Sita", lang: "en", printId: "china-scroll" }),
  );
  assert.match(nepali, /परम्परागत नेपाली चिनाको नमुना/);
  assert.match(nepali, /श्रीगणेशाय नमः/);
  assert.match(nepali, /त्रिभागी दशा/);
  assert.match(nepali, /योगिनी दशा/);
  assert.match(nepali, /विंशोत्तरी दशा/);
  assert.match(nepali, /ग्रह स्पष्ट/);
  assert.match(english, /Shri Ganeshaya Namah/);
  assert.match(english, /April 14, 1994/);
  assert.match(english, /Traditional|Graha Spashta|Tribhagi Dasha|Yogini Dasha|Vimshottari Dasha/);
  assert.match(english, /Asha/);
  assert.doesNotMatch(english, /परम्परागत नेपाली चिनाको नमुना/);
  assert.doesNotMatch(nepali, /[०-९]·[०-९]/);
  assert.doesNotMatch(english, /\d·/);
  assert.match(nepali, new RegExp(`>${china.lagnaChart[0].rashi}<`));
  assert.match(english, new RegExp(`>${china.lagnaChart[0].rashiNumber}<`));
  assert.match(nepali, new RegExp(`>${china.moonChart[0].rashi}<`));
  assert.match(english, new RegExp(`>${china.moonChart[0].rashiNumber}<`));
  assert.match(nepali, /योगिनी भुक्त[\s\S]*संवत्/);
  assert.doesNotMatch(nepali, /त्रिभागी भुक्त[\s\S]*संवत्[\s\S]*योगिनी दशा/);
  assert.doesNotMatch(nepali, /विंशोत्तरी भुक्त[\s\S]*संवत्/);
  assert.match(english, /Yogini with dates[\s\S]*Ends/);
  assert.doesNotMatch(english, /Tribhagi with dates[\s\S]*Ends[\s\S]*Yogini Dasha/);
  assert.doesNotMatch(english, /Vimshottari with dates[\s\S]*Ends/);
});
