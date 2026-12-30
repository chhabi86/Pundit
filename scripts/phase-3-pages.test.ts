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
  assert.doesNotMatch(calendar, /ApprovalBanner/);
});

test("Lagan shows the place time zone and keeps the ceremony lists", () => {
  const month = readFileSync(new URL("../src/components/LaganMonth.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/app/(public)/lagan/page.tsx", import.meta.url), "utf8");
  for (const tone of ["brata", "bibaha", "griha", "pasni", "chuda"]) {
    assert.match(month, new RegExp(`tone="${tone}"`));
  }
  assert.match(page, /place\.timeZone/);
  assert.match(page, /LaganMonth/);
  assert.doesNotMatch(page, /lagan-jumps/);
});

test("Festivals and Ekadashi share the event-list styling", () => {
  const festivals = readFileSync(new URL("../src/components/FestivalBoard.tsx", import.meta.url), "utf8");
  const ekadashi = readFileSync(new URL("../src/app/(public)/ekadashi/page.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(festivals, /festival-board event-list/);
  assert.match(ekadashi, /ekadashi-list event-list/);
  assert.match(css, /\.event-list \.card/);
  assert.doesNotMatch(css, /\.home-today/);
});

test("approval line shows Jyotishi Harisaran Bajgai and the portrait", () => {
  const banner = readFileSync(new URL("../src/components/ApprovalBanner.tsx", import.meta.url), "utf8");
  const signature = readFileSync(new URL("../src/lib/premium-signature.ts", import.meta.url), "utf8");
  assert.match(banner, /jyotishi-harisaran-bajgai/);
  assert.match(signature, /Jyotishi Harisaran Bajgai/);
  assert.doesNotMatch(banner, /Hari Sharma/);
  assert.doesNotMatch(signature, /Hari Sharma/);
});
