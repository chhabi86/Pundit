import assert from "node:assert/strict";
import test from "node:test";
import { grahaPositions } from "../src/lib/jyotish/ephemeris";
import { monthSait, saitWindowsForDay } from "../src/lib/jyotish/jyotih-sara-sait";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { weekdayIndex } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

const place = placeById("etna-oh");

test("Griha Pravesh keeps only Jyotih Sara months, weekdays, nakshatras, and tithis", () => {
  const baisakh = monthSait(bsToAd(2083, 1, 1), place);
  const poush = monthSait(bsToAd(2083, 9, 1), place);
  assert.equal(poush.griha.length, 0);
  assert.ok(baisakh.griha.length > 0);
  for (const row of baisakh.griha) {
    assert.ok([1, 3, 4, 5, 6].includes(row.vara), row.ad);
    assert.ok([26, 4, 3, 13, 16, 11, 20, 25].includes(row.nak), `${row.ad} nak ${row.nak}`);
    // Jyotih Sara p. 195 v433 forbids Rikta and Amavasya. Purnima stays open.
    assert.ok(![4, 9, 14, 30].includes(row.tithi), `${row.ad} tithi ${row.tithi}`);
    assert.ok(![1, 4, 7, 10].includes(row.lagna), `${row.ad} lagna ${row.lagna}`);
  }
});

test("Pasni rejects Rikta, Nanda, Ashtami, Dwadashi, Amavasya, and Sunday Tuesday Saturday", () => {
  const month = monthSait(bsToAd(2083, 9, 1), place);
  assert.ok(month.pasni.length > 0);
  for (const row of month.pasni) {
    assert.ok(![0, 2, 6].includes(weekdayIndex(row.ad)));
    assert.ok(![1, 4, 6, 8, 9, 11, 12, 14].includes(row.tithi));
    assert.ok(!(row.paksha === "krishna" && row.tithi === 15));
    assert.ok(![1, 8, 12].includes(row.lagna));
  }
});

test("Chudakarma stays in Uttarayana and avoids Chaitra, Rikta, and excluded weekdays", () => {
  const magh = monthSait(bsToAd(2083, 10, 1), place);
  const chaitra = monthSait(bsToAd(2083, 12, 1), place);
  assert.equal(chaitra.chuda.length, 0);
  for (const row of magh.chuda) {
    assert.ok([1, 3, 4, 5].includes(row.vara), row.ad);
    assert.notEqual(row.nak, 16);
    assert.ok(![1, 4, 6, 8, 9, 12, 14].includes(row.tithi));
    assert.ok(!(row.tithi === 15));
    const sun = panchangForDay(row.ad, place).sunRashiEn;
    assert.ok(sun.length > 0);
  }
  assert.equal(saitWindowsForDay(bsToAd(2083, 12, 1), place, "chuda").length, 0);
});

test("Poush 30 in Ohio is not a Chudakarma day", () => {
  const poush = monthSait(bsToAd(2083, 9, 1), place);
  assert.equal(poush.chuda.length, 0);
  assert.equal(saitWindowsForDay("2027-01-14", place, "chuda").length, 0);
});

test("Chudakarma excludes Uttara Bhadrapada and the other Dhruva nakshatras", () => {
  const allowed = [0, 4, 6, 7, 12, 13, 14, 17, 21, 22, 23, 26];
  for (const month of [10, 11, 1, 2, 3]) {
    const rows = monthSait(bsToAd(2083, month, 1), place).chuda;
    for (const row of rows) {
      assert.ok(allowed.includes(row.nak), `${row.ad} nak ${row.nak}`);
      assert.notEqual(row.nak, 25);
      assert.ok(![3, 11, 20, 25].includes(row.nak), `${row.ad} dhruva ${row.nak}`);
    }
  }
  const falgun = monthSait(bsToAd(2083, 11, 1), place).chuda;
  assert.ok(falgun.length > 0);
});

test("Griha Pravesh keeps the fourth and eighth houses empty", () => {
  const rows = [1, 2, 10, 11].flatMap((month) => monthSait(bsToAd(2083, month, 1), place).griha);
  assert.ok(rows.length > 0);
  for (const row of rows) {
    const start = Date.parse(row.startAt);
    const end = Date.parse(row.endAt);
    const time = new Date((start + end) / 2);
    const lagna = row.lagna - 1;
    for (const graha of grahaPositions(time, false)) {
      const house = ((graha.rashi - lagna + 12) % 12) + 1;
      assert.ok(house !== 4 && house !== 8, `${row.ad} ${graha.id} house ${house}`);
    }
  }
});

test("an old house uses Jirna nakshatras and can open Mangsir", () => {
  const mangsir = monthSait(bsToAd(2083, 8, 1), place, { grihaHouse: "old" });
  const fresh = monthSait(bsToAd(2083, 8, 1), place);
  assert.equal(fresh.griha.length, 0);
  assert.ok(mangsir.griha.length > 0);
  const jirna = [3, 4, 7, 11, 13, 14, 20, 22, 23, 25, 26];
  for (const row of mangsir.griha) {
    assert.ok(jirna.includes(row.nak), `${row.ad} nak ${row.nak}`);
    assert.equal(row.bsMonth, 8);
  }
  const shrawan = monthSait(bsToAd(2083, 4, 1), place, { grihaHouse: "old" });
  assert.ok(shrawan.griha.every((row) => jirna.includes(row.nak)));
});
