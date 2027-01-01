import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli, localToUtc } from "../src/lib/jyotish/chart";
import { spashtaFromSidereal } from "../src/lib/jyotish/china";
import { grahaPositions } from "../src/lib/jyotish/ephemeris";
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

test("Cheena Ritu follows the sun rashi for the reported birth dates", () => {
  const cases = [
    ["2026-10-02", "Sharad", "शरद"],
    ["2026-06-01", "Grishma", "ग्रीष्म"],
    ["2027-01-20", "Shishira", "शिशिर"],
    ["2026-04-01", "Vasanta", "वसन्त"],
  ] as const;
  for (const [date, en, ne] of cases) {
    const birth = birthPlaceFromId("us-pa", date, "12:00");
    assert.ok(birth);
    const chart = computeKundli({
      date,
      time: "12:00",
      latitude: birth.latitude,
      longitude: birth.longitude,
      utcOffsetMinutes: birth.utcOffsetMinutes,
      place: birth.place,
    });
    assert.equal(chart.china?.rituEn, en, date);
    assert.equal(chart.china?.ritu, ne, date);
  }
});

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
  const nak = HODA_NE.findIndex((row) => (row as readonly string[]).includes(china.syllable));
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
  assert.match(nepali, /दशा–अन्तरदशा तालिका/);
  assert.doesNotMatch(nepali, /विंशोत्तरी महादशा र अन्तरदशा/);
  assert.ok(nepali.indexOf("विंशोत्तरी सामान्य") < nepali.indexOf("विंशोत्तरी भुक्त"));
  assert.ok(nepali.indexOf("विंशोत्तरी भुक्त") < nepali.indexOf("दशा–अन्तरदशा तालिका"));
  assert.match(nepali, /china-dasha-period-table/);
  assert.match(nepali, />महादशा</);
  assert.match(nepali, />अन्तरदशा</);
  assert.match(nepali, />देखि</);
  assert.match(nepali, />सम्म</);
  assert.match(nepali, /china-dasha-maha/);
  assert.equal((nepali.match(/china-dasha-maha/g) ?? []).length, 9);
  assert.match(nepali, /<tr class="is-current">/);
  assert.doesNotMatch(nepali, /china-dasha-antar/);
  assert.match(nepali, /ग्रह स्पष्ट/);
  assert.doesNotMatch(nepali, /होरा कुण्डली/);
  assert.match(nepali, /होरा /);
  assert.match(nepali, /द्रेष्काण कुण्डली/);
  assert.doesNotMatch(nepali, />अंश कुण्डली</);
  assert.match(nepali, /अंश \(नवांश\) कुण्डली/);
  assert.match(english, /Shri Ganeshaya Namah/);
  assert.match(english.replace(/<[^>]+>/g, ""), /April 14, 1994/);
  assert.match(english, /April <span class="china-num">14<\/span>, <span class="china-num">1994<\/span>/);
  assert.match(nepali, /जन्म मिति <b><span class="china-num">१९९४-०४-१४<\/span><\/b>/);
  assert.doesNotMatch(nepali, /चिनाको दिन|घडीको मिति/);
  assert.ok(nepali.indexOf("श्रीगणेशाय नमः") < nepali.indexOf("जन्म मिति"));
  assert.ok(nepali.indexOf("जन्म मिति") < nepali.indexOf("गणेशमाद्यं"));
  assert.equal(nepali.split("जन्म मिति").length, 2);
  assert.ok(english.indexOf("Shri Ganeshaya Namah") < english.indexOf("Date of birth"));
  assert.ok(english.indexOf("Date of birth") < english.indexOf("After bowing to Ganesha"));
  assert.equal(english.split("Date of birth").length, 2);
  assert.doesNotMatch(english, /Cheena day|Clock date/);
  assert.match(english, /Traditional|Graha Spashta|Tribhagi Dasha|Yogini Dasha|Vimshottari Dasha/);
  assert.match(english, />Mahadasha</);
  assert.match(english, />Antardasha</);
  assert.match(english, />From</);
  assert.match(english, />To</);
  const hindi = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "hi", sample: true }),
  );
  assert.match(hindi, /दशा–अंतर्दशा तालिका/);
  assert.doesNotMatch(hindi, /विंशोत्तरी महादशा और अंतर्दशा/);
  assert.match(english, /Dasha–Antardasha table/);
  assert.match(hindi, />अंतर्दशा</);
  assert.match(hindi, />से</);
  assert.match(hindi, />तक</);
  assert.match(english, /Asha/);
  assert.doesNotMatch(english, /परम्परागत नेपाली चिनाको नमुना/);
  assert.doesNotMatch(nepali, /[०-९]·[०-९]/);
  assert.doesNotMatch(english, /\d·/);
  assert.match(nepali, new RegExp(`>${china.lagnaChart[0].rashi}<`));
  assert.match(english, new RegExp(`>${china.lagnaChart[0].rashiNumber}<`));
  assert.match(nepali, new RegExp(`>${china.moonChart[0].rashi}<`));
  assert.match(english, new RegExp(`>${china.moonChart[0].rashiNumber}<`));
  const nepaliText = nepali.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(nepaliText, /[0-9]/);
  assert.match(nepali, /योगिनी भुक्त[\s\S]*संवत्/);
  assert.doesNotMatch(nepali, /त्रिभागी भुक्त[\s\S]*संवत्[\s\S]*योगिनी दशा/);
  assert.doesNotMatch(nepali, /विंशोत्तरी भुक्त[\s\S]*संवत्/);
  assert.match(english, /Yogini with dates[\s\S]*Ends/);
  assert.doesNotMatch(english, /Tribhagi with dates[\s\S]*Ends[\s\S]*Yogini Dasha/);
  assert.doesNotMatch(english, /Vimshottari with dates[\s\S]*Ends/);
});

test("spashta rounding keeps rashi 0–11 and never prints 30°, 60′, or 60″", () => {
  assert.deepEqual(spashtaFromSidereal(0), { rashi: 0, amsha: 0, kala: 0, vikala: 0 });
  assert.deepEqual(spashtaFromSidereal(29), { rashi: 0, amsha: 29, kala: 0, vikala: 0 });
  assert.deepEqual(spashtaFromSidereal(30), { rashi: 1, amsha: 0, kala: 0, vikala: 0 });
  assert.deepEqual(spashtaFromSidereal(359.5), { rashi: 11, amsha: 29, kala: 30, vikala: 0 });
  assert.deepEqual(spashtaFromSidereal(12 + 5 / 60 + 18 / 3600), { rashi: 0, amsha: 12, kala: 5, vikala: 18 });

  const carrySecond = spashtaFromSidereal(12 + 5 / 60 + 59.6 / 3600);
  assert.deepEqual(carrySecond, { rashi: 0, amsha: 12, kala: 6, vikala: 0 });

  const carryMinute = spashtaFromSidereal(12 + 59 / 60 + 59.6 / 3600);
  assert.deepEqual(carryMinute, { rashi: 0, amsha: 13, kala: 0, vikala: 0 });

  const carrySign = spashtaFromSidereal(29 + 59 / 60 + 59.6 / 3600);
  assert.deepEqual(carrySign, { rashi: 1, amsha: 0, kala: 0, vikala: 0 });

  const wrapCircle = spashtaFromSidereal(359 + 59 / 60 + 59.6 / 3600);
  assert.deepEqual(wrapCircle, { rashi: 0, amsha: 0, kala: 0, vikala: 0 });

  for (const sample of [0, 29.9999, 30, 180.25, 359.9999, -0.0002, 720.5]) {
    const spashta = spashtaFromSidereal(sample);
    assert.ok(spashta.rashi >= 0 && spashta.rashi <= 11);
    assert.ok(spashta.amsha >= 0 && spashta.amsha <= 29);
    assert.ok(spashta.kala >= 0 && spashta.kala <= 59);
    assert.ok(spashta.vikala >= 0 && spashta.vikala <= 59);
  }
});

test("Cheena graha spashta uses 0–11 gata rashi and four rows while charts stay 1–12", () => {
  const china = sampleChina();
  const birth = birthPlaceFromId("np-bagmati", "1994-04-14", "06:30");
  assert.ok(birth);
  const when = localToUtc("1994-04-14", "06:30", birth.utcOffsetMinutes);
  const positions = grahaPositions(when);

  for (const graha of china.grahas) {
    const position = positions.find((item) => item.id === graha.id);
    assert.ok(position);
    const spashta = spashtaFromSidereal(position.sidereal);
    assert.equal(Number(graha.rashiEn), spashta.rashi);
    assert.ok(spashta.rashi >= 0 && spashta.rashi <= 11);
    assert.equal(graha.degreeEn, String(spashta.amsha).padStart(2, "0"));
    assert.equal(graha.minuteEn, String(spashta.kala).padStart(2, "0"));
    assert.equal(graha.secondEn, String(spashta.vikala).padStart(2, "0"));
    assert.ok(Number(graha.degreeEn) <= 29);
    assert.ok(Number(graha.minuteEn) <= 59);
    assert.ok(Number(graha.secondEn) <= 59);
  }

  for (const house of [...china.lagnaChart, ...china.moonChart]) {
    const sign = Number(house.rashiNumber);
    assert.ok(sign >= 1 && sign <= 12);
  }

  const nepali = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "ne", sample: true }),
  );
  const english = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "en", sample: true }),
  );
  assert.match(nepali, /गत राशि/);
  assert.match(nepali, /अंश/);
  assert.match(nepali, /कला/);
  assert.match(nepali, /विकला/);
  assert.match(english, /Gata Rashi/);
  assert.match(english, /Amsha/);
  assert.match(english, /Kala/);
  assert.match(english, /Vikala/);
  assert.match(nepali, new RegExp(`<span class="china-num">${china.grahas[0].rashi}</span>`));
  assert.match(english, new RegExp(`<span class="china-num">${china.grahas[0].rashiEn}</span>`));
  assert.match(nepali, new RegExp(`<span class="china-num">${china.grahas[0].second}</span>`));
  assert.match(english, new RegExp(`<span class="china-num">${china.grahas[0].secondEn}</span>`));
  assert.match(nepali, new RegExp(`>${china.lagnaChart[0].rashi}<`));
  assert.match(english, new RegExp(`>${china.lagnaChart[0].rashiNumber}<`));
});
