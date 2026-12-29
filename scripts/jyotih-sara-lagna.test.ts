import assert from "node:assert/strict";
import test from "node:test";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import { formatLagna, swadeshodayaPala } from "../src/lib/jyotish/jyotih-sara-lagna";
import { lagnaSidereal } from "../src/lib/jyotish/ephemeris";
import { localToUtc } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

function chartFor(placeId: string, date: string, time: string) {
  const birth = birthPlaceFromId(placeId, date, time);
  assert.ok(birth);
  return computeKundli({
    date,
    time,
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  });
}

function angleDiff(a: number, b: number) {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

test("Lancaster reference birth is Makar by the book method and the exact ascendant", () => {
  const chart = chartFor("us-pa", "2026-10-02", "16:22");
  assert.equal(chart.whenUtc, "2026-10-02T20:22:00.000Z");
  assert.equal(chart.lagnaRashi.roman, "Makar");
  assert.equal(chart.lagnaWorking?.night, false);
  const book = formatLagna(chart.lagna);
  const exact = formatLagna(chart.exactLagna);
  assert.match(book.text, /^Makar /);
  assert.match(exact.text, /^Makar /);
  assert.ok(angleDiff(chart.lagna, chart.exactLagna) <= 3, `book ${book.text} exact ${exact.text}`);
  assert.ok(chart.lagnaWorking);
  assert.ok(chart.lagnaWorking.steps.length >= 1);
  assert.equal(chart.china?.lagnaEn, "Capricorn");
});

test("Ohio and Pennsylvania daylight and standard offsets stay on the place zone", () => {
  assert.equal(birthPlaceFromId("etna-oh", "2026-01-15", "16:22")?.utcOffsetMinutes, -300);
  assert.equal(birthPlaceFromId("etna-oh", "2026-07-15", "16:22")?.utcOffsetMinutes, -240);
  assert.equal(birthPlaceFromId("us-pa", "2026-10-02", "16:22")?.utcOffsetMinutes, -240);
  assert.equal(birthPlaceFromId("np-bagmati", "2026-10-02", "16:22")?.utcOffsetMinutes, 345);
  const afternoon = chartFor("us-pa", "2026-10-02", "16:22");
  const morning = chartFor("us-pa", "2026-10-02", "04:22");
  assert.notEqual(afternoon.lagnaRashi.roman, morning.lagnaRashi.roman);
  const asUtc = lagnaSidereal(new Date("2026-10-02T16:22:00Z"), 40.2732, -76.8867);
  assert.ok(angleDiff(afternoon.exactLagna, asUtc) > 45);
});

test("lagna cycles through all 12 rashis and stays near the exact ascendant", () => {
  for (const placeId of ["etna-oh", "us-pa", "np-bagmati"] as const) {
    for (const date of ["2026-01-15", "2026-07-15"] as const) {
      const rashis = new Set<string>();
      for (let hour = 0; hour < 24; hour += 1) {
        const time = `${String(hour).padStart(2, "0")}:22`;
        const chart = chartFor(placeId, date, time);
        rashis.add(chart.lagnaRashi.roman);
        const diff = angleDiff(chart.lagna, chart.exactLagna);
        assert.ok(diff <= 4, `${placeId} ${date} ${time} differs by ${diff.toFixed(2)}°`);
        const place = placeById(placeId);
        const when = localToUtc(date, time, place.timeZone);
        assert.equal(chart.whenUtc, when.toISOString());
      }
      assert.equal(rashis.size, 12, `${placeId} ${date} rashis ${[...rashis].join(",")}`);
    }
  }
});

test("Ohio Vrishchik becomes Dhanu at about 6:58 AM on 29 December 2026", () => {
  const chart = chartFor("etna-oh", "2026-12-29", "07:00");
  assert.equal(chart.lagnaRashi.roman, "Dhanu");
  assert.ok(chart.lagnaDegree < 1);
  assert.ok(chart.lagnaBoundary);
  assert.equal(chart.lagnaBoundary?.fromRoman, "Vrishchik");
  assert.equal(chart.lagnaBoundary?.toRoman, "Dhanu");
  assert.match(chart.lagnaBoundary?.bookLocal ?? "", /29\/12\/2026, 06:5[6-9]/);
  const later = chartFor("etna-oh", "2026-12-29", "07:30");
  assert.equal(later.lagnaBoundary, null);
});

test("the day lagna table covers sunrise to next sunrise in 12 rows", () => {
  const chart = chartFor("etna-oh", "2026-12-29", "07:00");
  assert.ok(chart.lagnaTable.length === 12 || chart.lagnaTable.length === 13);
  assert.equal(new Set(chart.lagnaTable.map((row) => row.rashi)).size, 12);
  for (let index = 1; index < chart.lagnaTable.length; index += 1) {
    assert.equal(chart.lagnaTable[index].startUtc, chart.lagnaTable[index - 1].endUtc);
    assert.equal(chart.lagnaTable[index].rashi, (chart.lagnaTable[index - 1].rashi + 1) % 12);
  }
  assert.equal(chart.lagnaTable.filter((row) => row.birth).length, 1);
  const span = Date.parse(chart.lagnaTable.at(-1)?.endUtc ?? "") - Date.parse(chart.lagnaTable[0].startUtc);
  assert.ok(span > 23 * 60 * 60 * 1000 && span < 25 * 60 * 60 * 1000);
});

test("swadeshodaya pala sums to one day for Ohio and Pennsylvania", () => {
  for (const placeId of ["etna-oh", "us-pa"] as const) {
    const pala = swadeshodayaPala(placeById(placeId).latitude, 23.44);
    const sum = pala.reduce((total, value) => total + value, 0);
    assert.ok(Math.abs(sum - 3600) < 1, `${placeId} sum ${sum}`);
    assert.equal(pala.length, 12);
  }
});
