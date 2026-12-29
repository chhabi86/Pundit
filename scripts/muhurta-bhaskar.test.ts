import assert from "node:assert/strict";
import test from "node:test";
import { monthMuhurat } from "../src/lib/jyotish/lagan";
import { tithiNumber, warnYoga, windowsForDay } from "../src/lib/jyotish/muhurta-bhaskar";
import { grahaPositions, lagnaSidereal, sunriseAt, sunsetAt } from "../src/lib/jyotish/ephemeris";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { weekdayIndex } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

const places = ["np-bagmati", "etna-oh"] as const;
const forbiddenBibaha = new Set([4, 5, 6, 7, 9, 12]);
const forbiddenBrata = new Set([4, 5, 6, 7, 8, 9]);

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
        if (row.paksha === "krishna") assert.ok(row.tithi === 2 || row.tithi === 3 || row.tithi === 5);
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

test("Kathmandu 2027 owner Bratabandha dates follow the updated rules", () => {
  const place = placeById("np-bagmati");
  const april8 = monthMuhurat("2027-04-08", place);
  assert.ok(april8.bratabandha.some((row) => row.ad === "2027-04-08"));
  assert.equal(april8.selectedBratabandha.ok, true);

  const april30 = monthMuhurat("2027-04-30", place);
  assert.equal(april30.selectedBratabandha.ok, false);
  assert.match(april30.selectedBratabandha.reasonEn, /Krishna tithi/);

  const june5 = monthMuhurat("2027-06-05", place);
  assert.equal(june5.selectedBratabandha.ok, false);

  const asar = monthMuhurat(bsToAd(2084, 3, 1), place);
  assert.doesNotMatch(asar.bratabandhaEmptyEn, /excludes Ashadh/);
  assert.ok(asar.bratabandha.length > 0);
  for (const row of asar.bratabandha) {
    if (row.paksha === "krishna") assert.ok(row.tithi === 2 || row.tithi === 3 || row.tithi === 5);
  }
});

test("tithiNumber and warnYoga use the tithi index only once", () => {
  assert.equal(tithiNumber(0), 1);
  assert.equal(tithiNumber(1), 2);
  assert.equal(tithiNumber(2), 3);
  assert.equal(tithiNumber(4), 5);
  assert.equal(tithiNumber(5), 6);
  assert.equal(tithiNumber(14), 15);
  assert.equal(tithiNumber(15), 1);
  assert.equal(tithiNumber(19), 5);
  assert.equal(tithiNumber(20), 6);
  assert.equal(tithiNumber(29), 30);

  const time = new Date("2027-07-05T18:45:00Z");
  assert.equal(warnYoga(time, 1, 1, 0), true, "Monday with Shukla Dwitiya is Mrityu");
  assert.equal(warnYoga(time, 1, 2, 0), false, "Monday with Tritiya is not the Mrityu tithi");
  assert.equal(warnYoga(time, 3, 2, 3), true, "Wednesday with Tritiya is Mrityu and Dagdha");
  assert.equal(warnYoga(time, 3, 3, 3), false, "Wednesday with Chaturthi is not Mrityu or Dagdha");
  assert.equal(warnYoga(time, 0, 4, 0), false, "Sunday with Krishna Panchami is not Mrityu");
  assert.equal(warnYoga(time, 0, 5, 0), true, "Sunday with Shashthi is Mrityu");
  assert.equal(warnYoga(time, 0, 11, 0), true, "Sunday Dagdha is Dwadashi");
  assert.equal(warnYoga(time, 1, 5, 0), true, "Monday Visha is Shashthi");
  assert.equal(warnYoga(time, 3, 8, 3), true, "Wednesday Krakacha is Navami");
});

test("Ohio Mrityu windows use the unshifted tithi", () => {
  const place = placeById("etna-oh");
  const ashadh = monthMuhurat("2027-07-05", place).bratabandha.find((row) => row.ad === "2027-07-05" && row.start === "14:38" && row.end === "15:04");
  assert.ok(ashadh);
  assert.equal(ashadh.vara, 1);
  assert.equal(ashadh.paksha, "shukla");
  assert.equal(ashadh.tithi, 2);
  assert.equal(ashadh.grade, "madhyam");

  for (const day of ["2027-03-10", "2027-03-24"]) {
    const row = monthMuhurat(day, place).bratabandha.find((item) => item.ad === day);
    assert.ok(row, day);
    assert.equal(row.vara, 3);
    assert.equal(row.tithi, 3);
    assert.equal(row.grade, "madhyam");
  }

  const bibaha = monthMuhurat("2027-04-25", place).bibaha.filter((row) => row.ad === "2027-04-25");
  const panchami = bibaha.find((row) => row.start === "21:49" && row.end === "22:07");
  const shashthi = bibaha.find((row) => row.start === "22:07" && row.end === "00:14");
  assert.ok(panchami);
  assert.ok(shashthi);
  assert.equal(panchami.paksha, "krishna");
  assert.equal(panchami.tithi, 5);
  assert.equal(panchami.grade, "shubham");
  assert.equal(shashthi.paksha, "krishna");
  assert.equal(shashthi.tithi, 6);
  assert.equal(shashthi.grade, "madhyam");
});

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
