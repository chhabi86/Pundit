import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("home keeps the month Patro and does not add a Today summary", () => {
  const home = readFileSync(new URL("../src/app/(public)/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(home, /HomeToday/);
  assert.match(home, /PatroCalendar/);
  assert.match(home, /sidebar/);
});

test("Patro keeps the grid and adds legend, Today, agenda, and keyboard movement", () => {
  const calendar = readFileSync(new URL("../src/components/PatroCalendar.tsx", import.meta.url), "utf8");
  assert.match(calendar, /patro-grid/);
  assert.match(calendar, /patro-legend/);
  assert.match(calendar, /todayMark/);
  assert.match(calendar, /patro-agenda/);
  assert.match(calendar, /PatroKeys/);
  assert.match(calendar, /विक्रम संवत् \(BS\)/);
  assert.match(calendar, /Gregorian calendar \(AD\)/);
  assert.match(calendar, /PanchangCard/);
});

test("Lagan keeps every ceremony list and only adds jump links", () => {
  const month = readFileSync(new URL("../src/components/LaganMonth.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/app/(public)/lagan/page.tsx", import.meta.url), "utf8");
  for (const tone of ["brata", "bibaha", "griha", "pasni", "chuda"]) {
    assert.match(month, new RegExp(`lagan-\\$\\{tone\\}|lagan-${tone}|tone="${tone}"`));
  }
  assert.match(page, /timeZone/);
  assert.match(page, /LaganMonth/);
  assert.doesNotMatch(page, /lagan-jumps/);
});
