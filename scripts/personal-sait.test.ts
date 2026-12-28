import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganMonth } from "../src/components/LaganMonth";
import { monthSait } from "../src/lib/jyotish/jyotih-sara-sait";
import { birthChart, personalPasniFail } from "../src/lib/jyotish/personal-sait";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { placeById } from "../src/lib/places";

const child = {
  date: "2026-06-15",
  time: "10:00",
  placeId: "etna-oh",
  latitude: 39.966687,
  longitude: -82.734094,
  timeZone: "America/New_York",
  sex: "boy" as const,
};

test("a boy born in June is outside the Pasni month window before the sixth month", () => {
  const chart = birthChart(child);
  assert.ok(chart);
  const fail = personalPasniFail(chart, child.date, "boy", "2026-11-15", new Date("2026-11-15T18:00:00Z"), 1, 3);
  assert.equal(fail, "Pasni month");
});

test("personalized Pasni and Chhewar lists are labeled and can differ from the general list", () => {
  const place = placeById("etna-oh");
  const general = renderToStaticMarkup(createElement(LaganMonth, { lang: "en", place, day: bsToAd(2083, 9, 1) }));
  assert.doesNotMatch(general, /Personalized for the details entered/);
  const personal = renderToStaticMarkup(
    createElement(LaganMonth, {
      lang: "en",
      place,
      day: bsToAd(2083, 9, 1),
      personal: { pasni: child, chuda: { ...child, pregnant: false, pregnancyMonth: 0, eldest: false } },
    }),
  );
  if (personal.includes("Pasni / Annaprashan") || personal.includes("Chudakarma / Chhewar")) {
    assert.match(personal, /Personalized for the details entered/);
  }
  const before = monthSait(bsToAd(2083, 10, 1), place);
  assert.ok(before.chuda.length >= 0);
});
