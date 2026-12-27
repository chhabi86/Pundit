import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganNote } from "../src/components/LaganNote";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { placeById } from "../src/lib/places";

function render(lang: "en" | "ne", month: number) {
  return renderToStaticMarkup(
    createElement(LaganNote, {
      lang,
      place: placeById("etna-oh"),
      day: bsToAd(2083, month, 1),
      basePath: "/patro",
    }),
  );
}

test("monthly lagan notices omit events that do not occur", () => {
  const emptyEn = render("en", 5);
  const emptyNe = render("ne", 5);
  assert.doesNotMatch(emptyEn, /none this month|Jupiter setting|Venus setting|Adhika Masa|Samaya Shuddhi|No marriage lagan|No bratabandha lagan/);
  assert.doesNotMatch(emptyNe, /यस महिना छैन|बृहस्पति अस्त|शुक्रास्त|अधिक मास|समय शुद्धि|यस महिना विवाह|यस महिना व्रतबन्ध/);
  assert.doesNotMatch(emptyEn, /patro-muhurat-grid/);

  const astaEn = render("en", 3);
  assert.match(astaEn, /Jupiter setting:/);
  assert.doesNotMatch(astaEn, /none this month|Venus setting|Jupiter rising/);

  const presentEn = render("en", 1);
  assert.match(presentEn, /Bibaha Muhurat/);
  assert.doesNotMatch(presentEn, /none this month|Jupiter setting|Venus setting/);
});

test("Bratabandha dates show the Krishna and Ashadh setting even without shuddhi events", () => {
  const html = renderToStaticMarkup(
    createElement(LaganNote, {
      lang: "en",
      place: placeById("np-bagmati"),
      day: "2027-04-08",
      basePath: "/patro",
    }),
  );
  assert.match(html, /Bratabandha Muhurat/);
  assert.doesNotMatch(html, /Samaya Shuddhi/);
  assert.match(html, /Krishna Dwitiya, Tritiya, and Panchami/);
  assert.match(html, /Ashadh Bratabandha is a community setting/);
});
