import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PanchangCard } from "../src/components/PanchangCard";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import {
  PANCHAK_START,
  moonLongitude,
  panchakEndLine,
  panchakDateLabel,
  panchakForMonth,
  panchakNoticeLines,
  panchakStartLine,
  panchakWindowsUtc,
} from "../src/lib/jyotish/panchak";
import { localDate } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

test("Panchak starts at 300 degrees and ends at 360 degrees", () => {
  const windows = panchakWindowsUtc(new Date("2026-05-01T00:00:00Z"), new Date("2026-06-15T00:00:00Z"));
  assert.ok(windows.length >= 1);
  for (const window of windows) {
    const beforeStart = new Date(window.start.getTime() - 60_000);
    const afterStart = new Date(window.start.getTime() + 60_000);
    const beforeEnd = new Date(window.end.getTime() - 60_000);
    const afterEnd = new Date(window.end.getTime() + 60_000);
    assert.ok(moonLongitude(beforeStart) < PANCHAK_START);
    assert.ok(moonLongitude(afterStart) >= PANCHAK_START);
    assert.ok(moonLongitude(beforeEnd) > 180);
    assert.ok(moonLongitude(afterEnd) < 20);
    const days = (window.end.getTime() - window.start.getTime()) / 86_400_000;
    assert.ok(days > 4 && days < 6, `duration ${days}`);
  }
});

test("a month can overlap two Panchak windows and local times follow the place", () => {
  const place = placeById("np-bagmati");
  let foundTwo = false;
  for (let month = 1; month <= 12; month += 1) {
    const first = `2026-${String(month).padStart(2, "0")}-01`;
    const lastDate = new Date(Date.UTC(2026, month, 0)).getUTCDate();
    const last = `2026-${String(month).padStart(2, "0")}-${String(lastDate).padStart(2, "0")}`;
    const windows = panchakForMonth(first, last, place);
    assert.ok(windows.length >= 1, `${first} has no Panchak`);
    if (windows.length >= 2) foundTwo = true;
    for (const window of windows) {
      assert.equal(window.startDay, localDate(window.startUtc, "Asia/Kathmandu"));
      assert.ok(window.days >= 4 && window.days <= 5);
    }
  }
  assert.equal(foundTwo, true);
  const kathmandu = panchakForMonth("2026-05-01", "2026-05-31", placeById("np-bagmati"))[0];
  const ohio = panchakForMonth("2026-05-01", "2026-05-31", placeById("etna-oh"))[0];
  assert.equal(kathmandu.startUtc.toISOString(), ohio.startUtc.toISOString());
  assert.notEqual(kathmandu.startClock, ohio.startClock);
});

test("Panchak notices use Gregorian dates in English and Devanagari labels in Nepali", () => {
  const place = placeById("np-bagmati");
  const window = panchakForMonth("2026-05-01", "2026-05-31", place)[0];
  const english = panchakNoticeLines(window, "en");
  const nepali = panchakNoticeLines(window, "ne");
  const startCard = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay(window.startDay, place),
      lang: "en",
      placeName: "Bagmati, Nepal",
      panchak: [window],
    }),
  );
  const nepaliCard = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay(window.endDay, place),
      lang: "ne",
      placeName: "बागमती, नेपाल",
      panchak: [window],
    }),
  );
  assert.match(english.start, /Panchak Arambha/);
  assert.match(english.end, /Panchak Samapta/);
  assert.doesNotMatch(`${english.start} ${english.end}`, /Baisakh|Jestha|2083/);
  assert.match(panchakStartLine(window, "en"), /Panchak Arambha/);
  assert.match(panchakEndLine(window, "ne"), /पञ्चक समाप्त/);
  assert.match(nepali.start, /पञ्चकारम्भ/);
  assert.match(startCard, /Panchak Arambha/);
  assert.match(nepaliCard, /पञ्चक समाप्त/);
  assert.match(nepaliCard, /बजे/);
});

test("Nepali Panchak labels stay readable when an endpoint is outside the Bikram Sambat table", () => {
  const place = placeById("np-bagmati");
  assert.equal(panchakDateLabel("1943-04-10", "ne"), "April 10, 1943 ईस्वी");
  assert.equal(panchakDateLabel("2034-04-20", "ne"), "April 20, 2034 ईस्वी");
  assert.match(panchakDateLabel("1943-04-14", "ne"), /[०-९]/);
  const firstMonth = panchakForMonth("1943-04-14", "1943-04-30", place);
  assert.ok(firstMonth.length >= 1, "1943-04-14 has no Panchak");
  for (const [first, last] of [
    ["1943-04-14", "1943-04-30"],
    ["2034-04-01", "2034-04-13"],
  ] as const) {
    for (const window of panchakForMonth(first, last, place)) {
      const notice = panchakNoticeLines(window, "ne");
      assert.match(notice.start, /पञ्चकारम्भ/);
      assert.match(notice.end, /पञ्चक समाप्त/);
    }
  }
});

test("repeating a month scan reuses the same Panchak windows", () => {
  const place = placeById("np-bagmati");
  const first = panchakForMonth("2026-05-01", "2026-05-31", place);
  const second = panchakForMonth("2026-05-01", "2026-05-31", place);
  assert.deepEqual(
    first.map((window) => [window.startUtc.toISOString(), window.endUtc.toISOString()]),
    second.map((window) => [window.startUtc.toISOString(), window.endUtc.toISOString()]),
  );
});
