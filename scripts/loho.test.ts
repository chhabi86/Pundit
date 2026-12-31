import assert from "node:assert/strict";
import test from "node:test";
import { adMonthDays } from "../src/lib/patro-day";
import { BS_END_YEAR, BS_START_YEAR } from "../src/lib/jyotish/bs-calendar";
import {
  LOHO,
  LOHO_ANCHOR_BS,
  LOHO_BOUNDARY,
  lohoBannerLabel,
  lohoForBsYear,
  lohoIndex,
  lohoYearForDay,
  majorityBsYear,
} from "../src/lib/jyotish/loho";
import { adToBs, bsToAd } from "../src/lib/jyotish/sambat";

const CYCLE = ["मुषा", "गाई", "बाघ", "बिरालो", "गरूड", "सर्प", "घोडा", "भेडा", "वानर", "चरा", "कुकुर", "सुगुर"];

test("Loho follows the Bikram Sambat year from 2077 मुषा", () => {
  assert.equal(lohoIndex(2077), 1);
  assert.equal(lohoForBsYear(2077).ne, "मुषा");
  assert.equal(lohoForBsYear(2083).ne, "घोडा");
  assert.equal(lohoForBsYear(2084).ne, "भेडा");
  assert.equal(lohoForBsYear(2088).ne, "सुगुर");
  assert.equal(lohoForBsYear(2089).ne, "मुषा");
  assert.equal(lohoBannerLabel(2083, "ne"), "लोहो: घोडा");
  assert.equal(lohoBannerLabel(2083, "en"), "Loho: Horse (घोडा)");
});

test("the Loho order is the 12-year cycle and the index is a modular formula", () => {
  assert.equal(LOHO_BOUNDARY, "lhosar");
  assert.deepEqual(LOHO.map((animal) => animal.ne), CYCLE);
  assert.equal(LOHO_ANCHOR_BS, 2077);
  for (let year = 2077 - 36; year <= 2077 + 36; year += 1) {
    const expected = ((((year - 2077) % 12) + 12) % 12) + 1;
    assert.equal(lohoIndex(year), expected, `BS ${year}`);
    assert.equal(lohoForBsYear(year).ne, CYCLE[expected - 1], `BS ${year}`);
  }
});

test("known Loho anchors and far years match the cycle", () => {
  const anchors: [number, string][] = [
    [2077, "मुषा"],
    [2078, "गाई"],
    [2079, "बाघ"],
    [2080, "बिरालो"],
    [2081, "गरूड"],
    [2082, "सर्प"],
    [2083, "घोडा"],
    [2084, "भेडा"],
    [2089, "मुषा"],
    [2000, "भेडा"],
    [2050, "चरा"],
    [2100, "सुगुर"],
  ];
  for (const [year, animal] of anchors) assert.equal(lohoForBsYear(year).ne, animal, `BS ${year}`);
});

test("every Patro year from the calendar start through three further cycles stays on the formula", () => {
  for (let year = BS_START_YEAR; year <= BS_END_YEAR; year += 1) {
    const expected = ((((year - LOHO_ANCHOR_BS) % 12) + 12) % 12);
    assert.equal(lohoForBsYear(year).ne, CYCLE[expected], `BS ${year}`);
    assert.equal(lohoYearForDay(bsToAd(year, 1, 1)), year);
    const previousEnd = bsToAd(year, 12, 1);
    assert.equal(adToBs(previousEnd).year, year);
  }
  assert.equal(lohoYearForDay(bsToAd(2077, 1, 1)), 2077);
  assert.equal(lohoForBsYear(lohoYearForDay(bsToAd(2076, 12, 30))).ne, "मुषा");
  assert.equal(lohoForBsYear(lohoYearForDay(bsToAd(2077, 1, 1))).ne, "मुषा");
});

test("the lho changes on Poush 15, not on Baisakh 1", () => {
  assert.equal(bsToAd(2082, 9, 14), "2025-12-29");
  assert.equal(bsToAd(2082, 9, 15), "2025-12-30");
  assert.equal(bsToAd(2083, 9, 14), "2026-12-29");
  assert.equal(bsToAd(2083, 9, 15), "2026-12-30");
  assert.equal(lohoYearForDay("2025-12-29"), 2082);
  assert.equal(lohoForBsYear(lohoYearForDay("2025-12-29")).ne, "सर्प");
  assert.equal(lohoYearForDay("2025-12-30"), 2083);
  assert.equal(lohoForBsYear(lohoYearForDay("2025-12-30")).ne, "घोडा");
  assert.equal(lohoYearForDay("2026-12-29"), 2083);
  assert.equal(lohoForBsYear(lohoYearForDay("2026-12-29")).ne, "घोडा");
  assert.equal(lohoYearForDay("2026-12-30"), 2084);
  assert.equal(lohoForBsYear(lohoYearForDay("2026-12-30")).ne, "भेडा");
  assert.equal(lohoYearForDay("2026-12-31"), 2084);
  assert.equal(lohoForBsYear(lohoYearForDay("2026-12-31")).en, "Sheep");
  assert.equal(lohoForBsYear(lohoYearForDay(bsToAd(2083, 1, 1))).ne, "घोडा");
  assert.equal(lohoForBsYear(lohoYearForDay(bsToAd(2084, 9, 15))).ne, "वानर");
});

test("a negative remainder still lands on a cycle animal", () => {
  assert.equal((2000 - 2077) % 12, -5);
  assert.equal(lohoIndex(2000), 8);
  assert.equal(lohoIndex(2064), 12);
  assert.equal(lohoForBsYear(2064).ne, "सुगुर");
  assert.equal(lohoIndex(2065), 1);
});

test("the April 1943 English view uses Bikram Sambat 2000", () => {
  assert.equal(majorityBsYear(adMonthDays(1943, 4)), 2000);
  assert.equal(lohoBannerLabel(majorityBsYear(adMonthDays(1943, 4)), "en"), "Loho: Sheep (भेडा)");
  assert.equal(lohoBannerLabel(majorityBsYear(adMonthDays(1943, 4)), "ne"), "लोहो: भेडा");
});

test("an AD month uses the Bikram Sambat year covering most of that month", () => {
  assert.equal(majorityBsYear(adMonthDays(2026, 4)), 2083);
  assert.equal(majorityBsYear(adMonthDays(2027, 4)), 2084);
  assert.equal(lohoBannerLabel(majorityBsYear(adMonthDays(2026, 4)), "en"), "Loho: Horse (घोडा)");
  assert.equal(lohoBannerLabel(majorityBsYear(adMonthDays(2027, 4)), "ne"), "लोहो: भेडा");
  assert.equal(lohoBannerLabel(lohoYearForDay("2026-12-31"), "en"), "Loho: Sheep (भेडा)");
  assert.equal(lohoBannerLabel(lohoYearForDay("2026-12-31"), "ne"), "लोहो: भेडा");
  assert.equal(majorityBsYear(adMonthDays(2026, 12)), 2083);
});
