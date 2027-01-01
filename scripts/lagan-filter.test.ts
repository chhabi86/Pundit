import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganMonth } from "../src/components/LaganMonth";
import { missingLaganMessage, parseLaganRite, riteRows } from "../src/lib/lagan-filter";
import { placeById } from "../src/lib/places";

const place = placeById("etna-oh");
if (!place) throw new Error("Ohio place missing");

test("the lagan filter keeps only the chosen ceremony", () => {
  assert.equal(parseLaganRite("bibaha"), "bibaha");
  assert.equal(parseLaganRite("wedding"), "all");
  const html = renderToStaticMarkup(createElement(LaganMonth, {
    lang: "en",
    place,
    day: "2027-04-01",
    rite: "bibaha",
  }));
  assert.match(html, /Bibaha Muhurat/);
  assert.doesNotMatch(html, /Pasni \/ Annaprashan|Chudakarma|Bratabandha Muhurat|Griha Pravesh/);
});

test("a date without Vivah lagan says so and lists other dates", () => {
  const monthRows = riteRows("bibaha", "2027-04-01", place, {}, "ad");
  const taken = new Set(monthRows.map((row) => row.ad));
  const emptyDay = Array.from({ length: 30 }, (_, index) => `2027-04-${String(index + 1).padStart(2, "0")}`).find((day) => !taken.has(day));
  assert.ok(emptyDay);
  assert.equal(missingLaganMessage("bibaha", "en", emptyDay, "2027-04-01"), `No Vivah lagan on April ${Number(emptyDay.slice(8))}, 2027`);
  const html = renderToStaticMarkup(createElement(LaganMonth, {
    lang: "en",
    place,
    day: emptyDay,
    rite: "bibaha",
    selectedDate: emptyDay,
  }));
  assert.match(html, new RegExp(`No Vivah lagan on April ${Number(emptyDay.slice(8))}, 2027`));
  if (monthRows.length) assert.match(html, /Available dates this month/);
  else assert.match(html, /Nearest upcoming dates/);
});

test("Nepali and Hindi empty messages use Devanagari digits", () => {
  const nepali = missingLaganMessage("bibaha", "ne", "2027-04-15", "2027-04-01");
  const hindi = missingLaganMessage("pasni", "hi", "2027-04-15", "2027-04-01");
  assert.match(nepali, /[०-९]/);
  assert.doesNotMatch(nepali, /\d/);
  assert.match(nepali, /विवाह/);
  assert.match(hindi, /[०-९]/);
  assert.doesNotMatch(hindi, /\d/);
  assert.match(hindi, /अन्नप्राशन/);
});
