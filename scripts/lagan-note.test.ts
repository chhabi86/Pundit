import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganMonth } from "../src/components/LaganMonth";
import { LaganNote } from "../src/components/LaganNote";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { placeById } from "../src/lib/places";

test("Patro lagan note links to the lagan page and does not list muhurat", () => {
  const html = renderToStaticMarkup(createElement(LaganNote, { lang: "en", day: "2027-01-20" }));
  assert.match(html, /href="\/lagan\?day=2027-01-20"/);
  assert.doesNotMatch(html, /Bibaha Muhurat|Bratabandha Muhurat|patro-muhurat-list/);
});

test("lagan page hides a muhurta section when that month has no dates", () => {
  const poush = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "en", place: placeById("etna-oh"), day: bsToAd(2083, 9, 1) }),
  );
  assert.doesNotMatch(poush, /Bratabandha Muhurat|Bibaha Muhurat/);
  assert.match(poush, /Pasni \/ Annaprashan|Chudakarma \/ Chhewar/);

  const magh = renderToStaticMarkup(
    createElement(LaganMonth, { lang: "ne", place: placeById("etna-oh"), day: bsToAd(2083, 10, 1) }),
  );
  assert.match(magh, /व्रतबन्धमुहूर्त/);
  assert.match(magh, /विवाहमुहूर्त/);
  assert.match(magh, /गृहप्रवेश/);
  assert.doesNotMatch(magh, /पास्नी/);
  assert.match(magh, /चूडाकर्म/);
});
