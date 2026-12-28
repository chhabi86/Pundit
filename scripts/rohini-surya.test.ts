import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PanchangCard } from "../src/components/PanchangCard";
import { nakshatraIndex } from "../src/lib/jyotish/constants";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { grahaPositions } from "../src/lib/jyotish/ephemeris";
import {
  ROHINI_END,
  ROHINI_START,
  rohiniEntryLine,
  rohiniNoticeLines,
  rohiniSuryaForMonth,
  rohiniSuryaForPlace,
  rohiniSuryaUtc,
} from "../src/lib/jyotish/rohini-surya";
import { localDate } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

function sunAt(date: Date) {
  return grahaPositions(date).find((item) => item.id === "surya")?.sidereal ?? 0;
}

for (const year of [2021, 2026, 2027]) {
  test(`Rohini Surya ${year} starts at 40 degrees and lasts about 13 to 14 days`, () => {
    const utc = rohiniSuryaUtc(year);
    const before = new Date(utc.start.getTime() - 60_000);
    const after = new Date(utc.start.getTime() + 60_000);
    const beforeEnd = new Date(utc.end.getTime() - 60_000);
    const afterEnd = new Date(utc.end.getTime() + 60_000);
    assert.ok(sunAt(before) < ROHINI_START);
    assert.ok(sunAt(after) >= ROHINI_START);
    assert.equal(nakshatraIndex(sunAt(after)), 3);
    assert.ok(sunAt(beforeEnd) < ROHINI_END);
    assert.ok(sunAt(afterEnd) >= ROHINI_END);
    assert.equal(nakshatraIndex(sunAt(afterEnd)), 4);
    const days = (utc.end.getTime() - utc.start.getTime()) / 86_400_000;
    assert.ok(days > 13 && days < 15, `duration ${days}`);
  });
}

test("Rohini Surya local times follow the selected place timezone", () => {
  const kathmandu = rohiniSuryaForPlace(2026, placeById("np-bagmati"));
  const ohio = rohiniSuryaForPlace(2026, placeById("etna-oh"));
  assert.equal(kathmandu.startUtc.toISOString(), ohio.startUtc.toISOString());
  assert.equal(kathmandu.startDay, localDate(kathmandu.startUtc, "Asia/Kathmandu"));
  assert.equal(ohio.startDay, localDate(ohio.startUtc, "America/New_York"));
  assert.notEqual(kathmandu.startClock, ohio.startClock);
  assert.ok(kathmandu.days >= 13 && kathmandu.days <= 14);
});

test("monthly Rohini notice appears only in overlapping months", () => {
  const place = placeById("np-bagmati");
  const window = rohiniSuryaForPlace(2026, place);
  const may = rohiniSuryaForMonth("2026-05-01", "2026-05-31", place);
  const june = rohiniSuryaForMonth("2026-06-01", "2026-06-30", place);
  const january = rohiniSuryaForMonth("2026-01-01", "2026-01-31", place);
  assert.ok(may);
  assert.equal(may?.startDay, window.startDay);
  if (window.endDay.startsWith("2026-06")) assert.ok(june);
  assert.equal(january, null);
});

test("patro shows the Rohini notice in May and hides it in January", () => {
  const place = placeById("np-bagmati");
  const window = rohiniSuryaForPlace(2026, place);
  const english = rohiniNoticeLines(window, "en");
  const nepali = rohiniNoticeLines(window, "ne");
  const may = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay(window.startDay, place),
      lang: "en",
      placeName: "Bagmati, Nepal",
      rohini: window,
    }),
  );
  const january = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay("2026-01-15", place),
      lang: "en",
      placeName: "Bagmati, Nepal",
      rohini: rohiniSuryaForMonth("2026-01-01", "2026-01-31", place),
    }),
  );
  const nepaliCard = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay(window.startDay, place),
      lang: "ne",
      placeName: "बागमती, नेपाल",
      rohini: window,
    }),
  );
  assert.match(english.title, /Rohinyam Suryah/);
  assert.match(rohiniEntryLine(window, "en"), /Sun enters Rohini Nakshatra/);
  assert.match(english.duration, /Duration:/);
  assert.doesNotMatch(`${english.start} ${english.end}`, /Baisakh|Jestha|2083/);
  assert.equal(rohiniSuryaForMonth("2026-01-01", "2026-01-31", place), null);
  assert.match(may, /Rohinyam Suryah/);
  assert.match(may, /Sun enters Rohini Nakshatra/);
  assert.doesNotMatch(january, /Rohinyam Suryah|Sun in Rohini/);
  assert.match(nepali.title, /रोहिण्याम् सूर्यः/);
  assert.match(rohiniEntryLine(window, "ne"), /बजे/);
  assert.match(nepali.duration, /अवधि:/);
  assert.match(nepaliCard, /रोहिण्याम् सूर्यः/);
});
