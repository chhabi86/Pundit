import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { cheenaDisplayName } from "../src/lib/devanagari-name";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";

test("Latin Cheena names become Devanagari, and names already in Devanagari stay as typed", () => {
  assert.equal(cheenaDisplayName("Harisaran", true), "हरिशरण");
  assert.equal(cheenaDisplayName("Sharma", true), "शर्मा");
  assert.equal(cheenaDisplayName("हरिशरण", true), "हरिशरण");
  assert.equal(cheenaDisplayName("Harisaran", false), "Harisaran");
  assert.equal(cheenaDisplayName("Asha", true), "आशा");
});

test("Nepali and Hindi Cheena show transliterated parent names, and English keeps Latin", () => {
  const birth = birthPlaceFromId("np-bagmati", "1994-04-14", "06:30");
  assert.ok(birth);
  const china = computeKundli({
    date: "1994-04-14",
    time: "06:30",
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  }).china;
  assert.ok(china);
  const props = { china, childName: "Asha", fatherName: "Harisaran", motherName: "Sharma" };
  const nepali = renderToStaticMarkup(createElement(ChinaScroll, { ...props, lang: "ne" }));
  const hindi = renderToStaticMarkup(createElement(ChinaScroll, { ...props, lang: "hi" }));
  const english = renderToStaticMarkup(createElement(ChinaScroll, { ...props, lang: "en" }));
  assert.match(nepali, /पिता नाम <b>हरिशरण<\/b> माता नाम <b>शर्मा<\/b>/);
  assert.match(nepali, /नाम <b>[^<]* आशा<\/b>/);
  assert.doesNotMatch(nepali, /Harisaran|Sharma|Asha/);
  assert.match(hindi, /हरिशरण/);
  assert.match(hindi, /शर्मा/);
  assert.match(english, /Father <b>Harisaran<\/b>/);
  assert.match(english, /Mother <b>Sharma<\/b>/);
  assert.match(english, /Asha/);
});
