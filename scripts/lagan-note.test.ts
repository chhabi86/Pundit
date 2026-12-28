import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganMonth } from "../src/components/LaganMonth";
import { PanchangCard } from "../src/components/PanchangCard";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { bsToAd } from "../src/lib/jyotish/sambat";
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

test("lagan page hides a muhurta section when that month has no dates", () => {
  const poush = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "en", place: placeById("etna-oh"), day: bsToAd(2083, 9, 1) }),
  );
  assert.doesNotMatch(poush, /Bratabandha Muhurat|Bibaha Muhurat/);
  assert.match(poush, /Pasni \/ Annaprashan/);
  assert.doesNotMatch(poush, /Chudakarma \/ Chhewar/);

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
});
