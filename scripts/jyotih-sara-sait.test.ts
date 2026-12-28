import assert from "node:assert/strict";
import test from "node:test";
import { monthSait, saitWindowsForDay } from "../src/lib/jyotish/jyotih-sara-sait";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { weekdayIndex } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

const place = placeById("etna-oh");

test("Griha Pravesh keeps only Jyotih Sara months, weekdays, nakshatras, and tithis", () => {
  const magh = monthSait(bsToAd(2083, 10, 1), place);
  const poush = monthSait(bsToAd(2083, 9, 1), place);
  assert.ok(poush.griha.every((row) => row.ad >= "2027-01-14"));
  for (const row of magh.griha) {
    assert.ok([1, 3, 4, 5, 6].includes(row.vara), row.ad);
    assert.ok([26, 4, 3, 13, 16, 11, 20, 25].includes(row.nak), `${row.ad} nak ${row.nak}`);
    // Jyotih Sara p. 195 v433 forbids Rikta and Amavasya. Purnima stays open.
    assert.ok(![4, 9, 14, 30].includes(row.tithi), `${row.ad} tithi ${row.tithi}`);
    assert.ok(![1, 4, 7, 10].includes(row.lagna), `${row.ad} lagna ${row.lagna}`);
  }
});

test("Pasni rejects Rikta, Nanda, Ashtami, Dwadashi, Amavasya, and Sunday Tuesday Saturday", () => {
  const month = monthSait(bsToAd(2083, 11, 1), place);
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
