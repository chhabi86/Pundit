import assert from "node:assert/strict";
import test from "node:test";
import { monthMuhurat } from "../src/lib/jyotish/lagan";
import { windowsForDay } from "../src/lib/jyotish/muhurta-bhaskar";
import { grahaPositions, lagnaSidereal, sunriseAt, sunsetAt } from "../src/lib/jyotish/ephemeris";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { weekdayIndex } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

const places = ["np-bagmati", "etna-oh"] as const;
const forbiddenBibaha = new Set([4, 5, 6, 7, 9, 12]);
const forbiddenBrata = new Set([3, 4, 5, 6, 7, 8, 9]);

function house(grahaRashi: number, from: number) {
  return ((grahaRashi - from + 12) % 12) + 1;
}

for (const placeId of places) {
  test(`${placeId} BS 2083 applies Muhurta-Bhaskar month rules`, () => {
    const place = placeById(placeId);
    for (let month = 1; month <= 12; month += 1) {
      const result = monthMuhurat(bsToAd(2083, month, 1), place);
      if (forbiddenBibaha.has(month)) {
        assert.equal(result.bibaha.length, 0, `${placeId} month ${month} bibaha`);
        assert.match(result.bibahaEmptyEn, /Muhurta-Bhaskar p\. 79/);
      } else if (!result.bibaha.length) {
        assert.match(result.bibahaEmptyEn, /Largest blocker/);
      }
      if (forbiddenBrata.has(month)) {
        assert.equal(result.bratabandha.length, 0, `${placeId} month ${month} bratabandha`);
        assert.match(result.bratabandhaEmptyEn, /Muhurta-Bhaskar p\. 66/);
      } else if (!result.bratabandha.length) {
        assert.match(result.bratabandhaEmptyEn, /Largest blocker/);
      }
      for (const row of result.bibaha) {
        assert.equal(row.bsMonth, month);
        assert.ok(row.start && row.end);
        const day = windowsForDay(row.ad, place, "bibaha", false);
        const window = day.windows.find((item) => item.lagna === row.lagna);
        assert.ok(window, `${row.ad} bibaha window`);
        const mid = new Date((window.start.getTime() + window.end.getTime()) / 2);
        const lagna = Math.floor(lagnaSidereal(mid, place.latitude, place.longitude) / 30);
        const positions = grahaPositions(mid, false);
        const moon = positions.find((item) => item.id === "chandra");
        assert.ok(moon);
        for (const graha of positions) {
          assert.notEqual(house(graha.rashi, lagna), 7, `${row.ad} ${graha.id} in 7th from lagna`);
          assert.notEqual(house(graha.rashi, moon.rashi), 7, `${row.ad} ${graha.id} in 7th from Moon`);
        }
      }
      for (const row of result.bratabandha) {
        assert.equal(row.bsMonth, month);
        assert.notEqual(weekdayIndex(row.ad), 2);
        assert.notEqual(weekdayIndex(row.ad), 6);
        if (row.paksha === "krishna") assert.ok(row.tithi === 2 || row.tithi === 3);
        const day = windowsForDay(row.ad, place, "bratabandha", false);
        const window = day.windows.find((item) => item.lagna === row.lagna);
        assert.ok(window);
        const rise = sunriseAt(place, row.ad).getTime();
        const set = sunsetAt(place, row.ad).getTime();
        const limit = rise + 0.6 * (set - rise);
        assert.ok(window.start.getTime() >= rise - 1000);
        assert.ok(window.end.getTime() <= limit + 60_000);
      }
    }
  });
}

test("Kathmandu and Ohio lagna clocks differ for the same BS month", () => {
  const kathmandu = monthMuhurat(bsToAd(2083, 1, 1), placeById("np-bagmati"));
  const ohio = monthMuhurat(bsToAd(2083, 1, 1), placeById("etna-oh"));
  assert.ok(kathmandu.bibaha.length + kathmandu.bratabandha.length > 0);
  assert.ok(ohio.bibaha.length + ohio.bratabandha.length > 0);
  const left = kathmandu.bratabandha[0] ?? kathmandu.bibaha[0];
  const right = ohio.bratabandha.find((row) => row.ad === left.ad) ?? ohio.bibaha.find((row) => row.ad === left.ad);
  if (right) assert.notEqual(left.start, right.start);
  else assert.notEqual(left.ad, ohio.bratabandha[0]?.ad ?? ohio.bibaha[0]?.ad);
});
