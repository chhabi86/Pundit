import assert from "node:assert/strict";
import test from "node:test";
import { festivalsForYear } from "../src/lib/jyotish/major-festivals";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { placeById } from "../src/lib/places";

test("an uncached place spanning two Gregorian years stays fast and keeps festival dates", () => {
  const fresh = placeById("us-ca");
  const started = Date.now();
  const rows = festivalsForYear(fresh, "2026-01-01", "2026-12-31");
  for (let day = 16; day <= 31; day += 1) panchangForDay(`2026-12-${day}`, fresh);
  for (let day = 1; day <= 13; day += 1) panchangForDay(`2027-01-${String(day).padStart(2, "0")}`, fresh);
  const elapsed = Date.now() - started;
  assert.ok(elapsed < 3000, `cold load took ${elapsed}ms`);

  const home = placeById("np-bagmati");
  const expected = festivalsForYear(home, "2026-01-01", "2026-12-31");
  assert.equal(expected.find((row) => row.id === "holi")?.day, "2026-03-03");
  assert.equal(expected.find((row) => row.id === "shivaratri")?.day, "2026-02-15");
  assert.equal(expected.find((row) => row.id === "dashami")?.day, "2026-10-21");
  assert.equal(expected.find((row) => row.id === "laxmi")?.day, "2026-11-08");
  assert.equal(expected.find((row) => row.id === "sonam")?.day, "2026-01-19");
  assert.equal(expected.find((row) => row.id === "gyalpo")?.day, "2026-02-18");
  assert.ok(rows.length >= 50);

  const shivaratri = panchangForDay("2026-02-15", home);
  const nextDay = panchangForDay("2026-02-16", home);
  assert.ok(shivaratri.festivalsEn.includes("Maha Shivaratri"));
  assert.equal(nextDay.festivalsEn.includes("Maha Shivaratri"), false);
  const laxmi = panchangForDay("2026-11-08", home);
  assert.ok(laxmi.festivalsEn.includes("Laxmi Puja"));
  assert.match(shivaratri.tithiEn, /Trayodashi|Chaturdashi|Dwadashi/);
});
