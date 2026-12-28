import assert from "node:assert/strict";
import test from "node:test";
import { festivalTiming } from "../src/lib/jyotish/festival-timings";
import { festivalsForYear } from "../src/lib/jyotish/major-festivals";
import { placeById } from "../src/lib/places";

function festival(placeId: string, id: string) {
  const place = placeById(placeId);
  const row = festivalsForYear(place, "2026-01-01", "2026-12-31").find((item) => item.id === id);
  assert.ok(row, `${placeId} missing ${id}`);
  return { place, row };
}

test("festival panchang lines include ghadi, pala, and a local clock", () => {
  const { place, row } = festival("np-bagmati", "dashami");
  const english = festivalTiming(place, row, "en");
  const nepali = festivalTiming(place, row, "ne");
  assert.match(english.sunrise, /^Sunrise \d{1,2}:\d{2} (AM|PM)$/);
  assert.match(english.tithi, /Dashami until \d+ ghadi \d{2} pala/);
  assert.match(english.nakshatra, /until \d+ ghadi \d{2} pala/);
  assert.match(nepali.tithi, /घटी/);
  assert.match(nepali.tithi, /पला/);
  assert.match(nepali.nakshatra, /[०-९]+ घटी/);
  assert.doesNotMatch(english.tithi, /[०-९]|२०८|Baisakh|Kartik 2083/);
});

test("major festival sait windows shift between Bagmati and Ohio", () => {
  for (const id of ["dashami", "laxmi", "bhai", "chhath"]) {
    const home = festival("np-bagmati", id);
    const away = festival("etna-oh", id);
    const homeTiming = festivalTiming(home.place, home.row, "en");
    const awayTiming = festivalTiming(away.place, away.row, "en");
    assert.ok(homeTiming.windows.length > 0, `${id} has no Bagmati window`);
    assert.ok(awayTiming.windows.length > 0, `${id} has no Ohio window`);
    assert.notEqual(homeTiming.sait || homeTiming.windows[0], awayTiming.sait || awayTiming.windows[0]);
  }
  const dashami = festivalTiming(festival("np-bagmati", "dashami").place, festival("np-bagmati", "dashami").row, "en");
  assert.ok(dashami.windows.some((window) => /Tika window|Abhijit|Vijay|Aparahna/.test(window)));
  assert.match(dashami.note, /Chandra vaas/);
  const laxmi = festivalTiming(festival("np-bagmati", "laxmi").place, festival("np-bagmati", "laxmi").row, "ne");
  assert.ok(laxmi.windows.some((window) => window.includes("प्रदोष")));
  assert.ok(laxmi.windows.some((window) => window.includes("वृषभ")));
  const chhath = festivalTiming(festival("np-bagmati", "chhath").place, festival("np-bagmati", "chhath").row, "en");
  assert.ok(chhath.windows.some((window) => window.startsWith("Sandhya Arghya")));
  assert.ok(chhath.windows.some((window) => window.startsWith("Usha Arghya")));
});

test("Ram Navami does not publish a noon window after Navami ends", () => {
  const { place, row } = festival("np-bagmati", "ram-navami");
  assert.equal(row.day, "2026-03-27");
  const timing = festivalTiming(place, row, "en");
  assert.match(timing.tithi, /10:22 AM/);
  assert.equal(timing.windows.some((window) => window.startsWith("Madhyahna")), false);
  assert.match(timing.note, /Navami ends before Madhyahna/);
});

test("a skipped festival tithi still has a same-day span", () => {
  const place = placeById("np-bagmati");
  const rows = festivalsForYear(place, "2026-01-01", "2026-12-31");
  const dashami = rows.find((row) => row.id === "dashami");
  assert.ok(dashami);
  const timing = festivalTiming(place, dashami!, "en");
  assert.ok(timing.windows.length > 0);
});

test("generic observance notes are not labeled as sait", () => {
  const { place, row } = festival("np-bagmati", "fulpati");
  const timing = festivalTiming(place, row, "en");
  assert.equal(timing.sait, "");
  assert.match(timing.note, /Udaya tithi/);
});

test("sankranti festivals show ingress time and Punya Kaal", () => {
  const { place, row } = festival("np-bagmati", "baisakh");
  const timing = festivalTiming(place, row, "en");
  assert.match(timing.sankranti, /^Sankranti /);
  assert.match(timing.punya, /^Punya Kaal /);
  const nepali = festivalTiming(place, row, "ne");
  assert.match(nepali.punya, /पुण्यकाल/);
});
