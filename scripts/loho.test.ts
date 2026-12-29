import assert from "node:assert/strict";
import test from "node:test";
import { adMonthDays } from "../src/lib/patro-day";
import { lohoBannerLabel, lohoForBsYear, lohoIndex, majorityBsYear } from "../src/lib/jyotish/loho";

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

test("an AD month uses the Bikram Sambat year covering most of that month", () => {
  assert.equal(majorityBsYear(adMonthDays(2026, 12)), 2083);
  assert.equal(majorityBsYear(adMonthDays(2026, 4)), 2083);
  assert.equal(majorityBsYear(adMonthDays(2027, 4)), 2084);
  assert.equal(lohoBannerLabel(majorityBsYear(adMonthDays(2026, 4)), "en"), "Loho: Horse (घोडा)");
  assert.equal(lohoBannerLabel(majorityBsYear(adMonthDays(2027, 4)), "ne"), "लोहो: भेडा");
});
