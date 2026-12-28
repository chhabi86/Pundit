import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PanchangCard } from "../src/components/PanchangCard";
import { nakshatraIndex } from "../src/lib/jyotish/constants";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { sunMoonSidereal } from "../src/lib/jyotish/ephemeris";
import {
  NAKSHATRA_SPAN,
  ROHINI_END,
  ROHINI_START,
  SURYA_NAKSHATRA_NE,
  rohiniEntryLine,
  rohiniNoticeLines,
  rohiniSuryaForMonth,
  rohiniSuryaForPlace,
  rohiniSuryaUtc,
  suryaNakshatraForMonth,
  suryaNakshatraWindowsUtc,
} from "../src/lib/jyotish/rohini-surya";
import { bsMonthLength, bsToAd } from "../src/lib/jyotish/sambat";
import { localDate } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

function sunAt(date: Date) {
  return sunMoonSidereal(date).sun;
}

function boundary(index: number) {
  return index === 27 ? 0 : index * NAKSHATRA_SPAN;
}

test("all 27 solar nakshatra transits are continuous and last about 13 to 14 days", () => {
  const windows = suryaNakshatraWindowsUtc(new Date("2026-01-01T00:00:00Z"), new Date("2027-01-20T00:00:00Z"));
  const byIndex = new Map<number, (typeof windows)[number]>();
  for (const window of windows) {
    if (!byIndex.has(window.index)) byIndex.set(window.index, window);
  }
  assert.equal(byIndex.size, 27);
  for (let index = 0; index < 27; index += 1) {
    const window = byIndex.get(index);
    assert.ok(window, `missing nakshatra ${index}`);
    const before = new Date(window.start.getTime() - 60_000);
    const after = new Date(window.start.getTime() + 60_000);
    const beforeEnd = new Date(window.end.getTime() - 60_000);
    const afterEnd = new Date(window.end.getTime() + 60_000);
    if (index === 0) {
      assert.ok(sunAt(before) > 180);
      assert.ok(sunAt(after) < 20);
    } else {
      assert.ok(sunAt(before) < boundary(index));
      assert.ok(sunAt(after) >= boundary(index));
    }
    assert.equal(nakshatraIndex(sunAt(after)), index);
    const next = (index + 1) % 27;
    if (next === 0) {
      assert.ok(sunAt(beforeEnd) > 180);
      assert.ok(sunAt(afterEnd) < 20);
    } else {
      assert.ok(sunAt(beforeEnd) < boundary(index + 1));
      assert.ok(sunAt(afterEnd) >= boundary(index + 1));
    }
    assert.equal(nakshatraIndex(sunAt(afterEnd)), next);
    const days = (window.end.getTime() - window.start.getTime()) / 86_400_000;
    assert.ok(days > 13 && days < 15, `nakshatra ${index} duration ${days}`);
    assert.equal(SURYA_NAKSHATRA_NE[index].endsWith("सूर्यः"), true);
  }
  for (let i = 0; i < windows.length - 1; i += 1) {
    assert.equal(windows[i].end.getTime(), windows[i + 1].start.getTime());
    assert.equal(windows[i + 1].index, (windows[i].index + 1) % 27);
  }
});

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

test("solar nakshatra local times follow the selected place timezone", () => {
  const place = placeById("np-bagmati");
  const kathmandu = suryaNakshatraForMonth("2026-05-01", "2026-05-31", place);
  const ohio = suryaNakshatraForMonth("2026-05-01", "2026-05-31", placeById("etna-oh"));
  assert.ok(kathmandu.length >= 2);
  assert.equal(kathmandu[0].startUtc.toISOString(), ohio[0].startUtc.toISOString());
  assert.equal(kathmandu[0].startDay, localDate(kathmandu[0].startUtc, "Asia/Kathmandu"));
  assert.equal(ohio[0].startDay, localDate(ohio[0].startUtc, "America/New_York"));
  assert.notEqual(kathmandu[0].startClock, ohio[0].startClock);
  const rohiniKathmandu = rohiniSuryaForPlace(2026, place);
  const rohiniOhio = rohiniSuryaForPlace(2026, placeById("etna-oh"));
  assert.equal(rohiniKathmandu.startUtc.toISOString(), rohiniOhio.startUtc.toISOString());
  assert.notEqual(rohiniKathmandu.startClock, rohiniOhio.startClock);
});

test("Poush 2083 lists Mula, Purva Ashadha, and Uttara Ashadha, and Jestha 2083 lists Rohini once", () => {
  const place = placeById("np-bagmati");
  const poushFirst = bsToAd(2083, 9, 1);
  const poushLast = bsToAd(2083, 9, bsMonthLength(2083, 9));
  const poush = suryaNakshatraForMonth(poushFirst, poushLast, place);
  const poushNames = poush.map((window) => rohiniNoticeLines(window, "ne").title);
  assert.ok(poushNames.includes("मूले सूर्यः"), poushNames.join(", "));
  assert.ok(poushNames.includes("पूर्वाषाढायाम् सूर्यः"), poushNames.join(", "));
  assert.ok(poushNames.includes("उत्तराषाढायाम् सूर्यः"), poushNames.join(", "));
  const jesthaFirst = bsToAd(2083, 2, 1);
  const jesthaLast = bsToAd(2083, 2, bsMonthLength(2083, 2));
  const jestha = suryaNakshatraForMonth(jesthaFirst, jesthaLast, place);
  const rohini = jestha.filter((window) => window.index === 3);
  assert.equal(rohini.length, 1);
  assert.equal(rohiniNoticeLines(rohini[0], "ne").title, "रोहिण्याम् सूर्यः");
  assert.equal(rohiniSuryaForMonth(jesthaFirst, jesthaLast, place)?.startDay, rohini[0].startDay);
});

test("patro shows solar nakshatra notices in every month, including Rohini in May", () => {
  const place = placeById("np-bagmati");
  const window = rohiniSuryaForPlace(2026, place);
  const english = rohiniNoticeLines(window, "en");
  const nepali = rohiniNoticeLines(window, "ne");
  const mayWindows = suryaNakshatraForMonth("2026-05-01", "2026-05-31", place);
  const januaryWindows = suryaNakshatraForMonth("2026-01-01", "2026-01-31", place);
  const may = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay(window.startDay, place),
      lang: "en",
      placeName: "Bagmati, Nepal",
      surya: [window],
    }),
  );
  const january = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay("2026-01-15", place),
      lang: "en",
      placeName: "Bagmati, Nepal",
      surya: januaryWindows.filter((item) => item.startDay <= "2026-01-15" && item.endDay >= "2026-01-15"),
    }),
  );
  const nepaliCard = renderToStaticMarkup(
    createElement(PanchangCard, {
      panchang: panchangForDay(window.startDay, place),
      lang: "ne",
      placeName: "बागमती, नेपाल",
      surya: [window],
    }),
  );
  assert.ok(mayWindows.some((item) => item.index === 3));
  assert.ok(januaryWindows.length >= 2);
  assert.equal(januaryWindows.some((item) => item.index === 3), false);
  assert.match(english.title, /Sun in Rohini Nakshatra \(Rohinyam Suryah\)/);
  assert.match(rohiniEntryLine(window, "en"), /Sun enters Rohini Nakshatra \(Rohinyam Suryah\)/);
  assert.match(english.duration, /Duration:/);
  assert.doesNotMatch(`${english.start} ${english.end}`, /Baisakh|Jestha|2083/);
  assert.match(may, /Sun enters Rohini Nakshatra/);
  assert.match(january, /Sun enters|Sun in/);
  assert.doesNotMatch(january, /Rohinyam Suryah|Sun in Rohini/);
  assert.match(nepali.title, /रोहिण्याम् सूर्यः/);
  assert.match(rohiniEntryLine(window, "ne"), /बजे/);
  assert.match(nepali.duration, /अवधि:/);
  assert.match(nepaliCard, /रोहिण्याम् सूर्यः/);
  const mula = suryaNakshatraWindowsUtc(new Date("2026-12-01T00:00:00Z"), new Date("2027-01-10T00:00:00Z")).find((item) => item.index === 18);
  assert.ok(mula);
  const mulaPlace = suryaNakshatraForMonth("2026-12-01", "2026-12-31", place).find((item) => item.index === 18);
  if (mulaPlace) {
    assert.match(rohiniNoticeLines(mulaPlace, "en").title, /Sun in Mula Nakshatra/);
    assert.match(rohiniEntryLine(mulaPlace, "ne"), /मूले सूर्यः/);
  }
});
