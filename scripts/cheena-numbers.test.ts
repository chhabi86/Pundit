import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import { cheenaRashiLine } from "../src/lib/jyotish/cheena-lines";
import { splitCheenaNumbers, splitCheenaValues } from "../src/lib/jyotish/cheena-numbers";

function chinaFor(date: string, time: string) {
  const birth = birthPlaceFromId("us-pa", date, time);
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
  return chart.china;
}

test("Cheena number runs keep Devanagari and Latin digits with their separators", () => {
  assert.deepEqual(
    splitCheenaNumbers("राशौ ६ कन्या राशौ वर्ण ३").filter((part) => part.number).map((part) => part.text),
    ["६", "३"],
  );
  assert.deepEqual(
    splitCheenaNumbers("अंशके १९°२९′ नवांशके").filter((part) => part.number).map((part) => part.text),
    ["१९°२९′"],
  );
  assert.deepEqual(
    splitCheenaNumbers("चिनाको दिन २०२६-१०-०२ · १७:३६").filter((part) => part.number).map((part) => part.text),
    ["२०२६-१०-०२", "१७:३६"],
  );
  assert.deepEqual(
    splitCheenaNumbers("Birth time 16:22 · 21°08′").filter((part) => part.number).map((part) => part.text),
    ["16:22", "21°08′"],
  );
  assert.equal(splitCheenaNumbers("श्रीगणेशाय नमः").some((part) => part.number), false);
});

test("Nepali, Hindi, and English Cheena paint every digit run red and keep राशौ", () => {
  const china = chinaFor("2026-10-02", "16:22");
  assert.match(cheenaRashiLine(china), /^राशौ /);
  assert.doesNotMatch(cheenaRashiLine(china), /राशी/);
  for (const lang of ["ne", "hi", "en"] as const) {
    const html = renderToStaticMarkup(createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang }));
    const text = html.replace(/<[^>]+>/g, "");
    assert.doesNotMatch(text, /राशी [०-९0-9]/);
    if (lang !== "en") assert.match(text, /राशौ /);
    const numbers = [...html.matchAll(/<span class="china-num">([^<]+)<\/span>/g)].map((match) => match[1]);
    assert.ok(numbers.length > 20, `${lang} Cheena should mark its digit runs`);
    for (const value of numbers) assert.match(value, /^[0-9०-९]/);
    if (lang === "en") {
      assert.ok(numbers.includes(china.shakaEn));
      assert.ok(numbers.includes(china.clockEn));
      assert.ok(numbers.some((value) => value.includes("°")));
    } else {
      assert.ok(numbers.includes(china.shaka));
      assert.ok(numbers.includes(china.bsYear));
      assert.ok(numbers.includes(china.bsDay));
      assert.ok(numbers.includes(china.clock));
      assert.ok(numbers.includes(china.navamshaPada));
      assert.doesNotMatch(text, new RegExp(china.lagnaDegree.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.ok(numbers.includes(china.pada));
    }
  }
});

test("Cheena names and day-or-night stay bold, and the written lines flow as one block", () => {
  assert.deepEqual(
    splitCheenaValues("Day birth · Night birth", ["Day birth"]).filter((part) => part.value).map((part) => part.text),
    ["Day birth"],
  );
  assert.equal(splitCheenaValues("दिनगता", ["दिन"]).some((part) => part.value), false);
  assert.equal(splitCheenaValues("रात्रौ प्रातोदया सूर्ये", ["रात", "सूर्य"]).some((part) => part.value), false);
  assert.deepEqual(
    splitCheenaValues("होरा सूर्य", ["सूर्य"]).filter((part) => part.value).map((part) => part.text),
    ["सूर्य"],
  );
  const china = chinaFor("2026-10-02", "16:22");
  for (const lang of ["ne", "hi", "en"] as const) {
    const html = renderToStaticMarkup(createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang }));
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.match(html, /class="china-flow"/);
    assert.equal((html.match(/class="china-flow"/g) ?? []).length, 1);
    if (lang === "en") {
      assert.match(html, /<b>Day birth<\/b>/);
      assert.match(html, new RegExp(`<b>${china.birthNakshatraEn}</b>`));
      assert.match(html, new RegExp(`<b>${china.moonRashiEn}</b>`));
      assert.match(text, /parato|tasya/);
    } else {
      assert.match(html, new RegExp(`<b>${china.birthNakshatra}</b>`));
      assert.match(html, new RegExp(`<b>${china.moonRashi}</b>`));
      assert.match(html, /<b>दिनको<\/b>|<b>राती<\/b>|<b>दिन<\/b>|<b>रात<\/b>/);
      assert.match(text, /परतो|तस्य/);
      assert.match(text, /भुक्त/);
      assert.match(text, /अंशके/);
    }
  }
});
