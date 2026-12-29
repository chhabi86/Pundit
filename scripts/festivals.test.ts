import assert from "node:assert/strict";
import test from "node:test";
import { featuredFestivals, festivalDateLabel, festivalYearBounds, festivalsForYear, majorFestivals } from "../src/lib/jyotish/major-festivals";
import { placeById } from "../src/lib/places";

const BS_MARK = /वैशाख|जेठ|असार|साउन|भदौ|असोज|कात्तिक|मंसिर|पुस|माघ|फागुन|चैत|२०८|Baisakh|Bikram|BS /;

test("festival dates follow the selected place and can shift by a day", () => {
  const kathmandu = festivalsForYear(placeById("np-bagmati"), "2026-01-01", "2026-12-31");
  const ohio = festivalsForYear(placeById("etna-oh"), "2026-01-01", "2026-12-31");
  const pennsylvania = festivalsForYear(placeById("us-pa"), "2026-01-01", "2026-12-31");
  const kerala = festivalsForYear(placeById("in-kl"), "2026-01-01", "2026-12-31");
  assert.ok(kathmandu.length >= 50);
  assert.ok(ohio.length >= 50);
  assert.ok(ohio.some((row) => row.id === "bala"));
  assert.ok(pennsylvania.some((row) => row.id === "dashami"));
  assert.ok(kerala.some((row) => row.id === "laxmi"));
  const shifted = ["samvatsara", "janmashtami-smarta", "dashami", "shivaratri", "holi"].some((id) => {
    const home = kathmandu.find((row) => row.id === id)?.day;
    const away = ohio.find((row) => row.id === id)?.day;
    return Boolean(home && away && home !== away);
  });
  assert.equal(shifted, true);
  assert.equal(kathmandu.find((row) => row.id === "baisakh")?.day, "2026-04-14");
  assert.equal(kathmandu.find((row) => row.id === "gyalpo")?.day, "2026-02-18");
  assert.equal(kathmandu.find((row) => row.id === "sonam")?.day, "2026-01-19");
  assert.equal(kathmandu.find((row) => row.id === "holi")?.day, "2026-03-03");
  assert.equal(kathmandu.find((row) => row.id === "shivaratri")?.day, "2026-02-15");
  assert.equal(kathmandu.find((row) => row.id === "dashami")?.day, "2026-10-21");
});

test("English festival dates stay Gregorian and major festivals are marked", () => {
  const rows = festivalsForYear(placeById("np-bagmati"), "2026-01-01", "2026-12-31");
  const dashami = rows.find((row) => row.id === "dashami");
  const kabir = rows.find((row) => row.id === "kabir");
  assert.ok(dashami?.major);
  assert.equal(kabir?.major, false);
  const featured = featuredFestivals(rows);
  assert.equal(featured.length, majorFestivals(rows).length);
  assert.ok(featured.length > 6);
  assert.deepEqual(featured.map((row) => row.day), [...featured.map((row) => row.day)].sort());
  for (const id of ["dashami", "laxmi", "shivaratri", "teej", "janmashtami-smarta", "holi", "chhath", "maghe"]) {
    assert.ok(featured.some((row) => row.id === id), id);
  }
  assert.ok(rows.some((row) => row.id === "janmashtami-smarta" && /Nishita/.test(row.ruleEn)));
  assert.ok(rows.some((row) => row.id === "janmashtami-vaishnava" && /Rohini|Ashtami/.test(row.ruleEn)));
  assert.ok(rows.some((row) => row.id === "laxmi" && /Pradosh/.test(row.ruleEn)));
  const english = festivalDateLabel(dashami!.day, "en");
  assert.match(english, /October 21, 2026/);
  assert.match(english, /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), /);
  assert.doesNotMatch(english, BS_MARK);
  assert.doesNotMatch(english, /[०-९]/);
  const nepali = festivalDateLabel(dashami!.day, "ne");
  assert.match(nepali, /असोज|कात्तिक|२०८३/);
  assert.match(nepali, /आइतबार|सोमबार|मङ्गलबार|बुधबार|बिहीबार|शुक्रबार|शनिबार/);
  assert.match(nepali, /October २१, २०२६/);
  assert.doesNotMatch(nepali, /[0-9]/);
});

test("year bounds use BS years in Nepali and Gregorian years in English", () => {
  const nepali = festivalYearBounds("ne", { bsYear: "2083" }, "2026-12-28");
  const english = festivalYearBounds("en", { adYear: "2026" }, "2026-12-28");
  assert.equal(nepali.year, 2083);
  assert.equal(english.year, 2026);
  assert.equal(english.start, "2026-01-01");
  assert.equal(english.end, "2026-12-31");
  assert.ok(nepali.start < "2026-05-01" && nepali.end > "2027-03-01");
  assert.equal(festivalYearBounds("ne", { adYear: "2000" }, "2026-12-28").year, 2057);
  assert.equal(festivalYearBounds("en", { bsYear: "2083" }, "2026-12-28").year, 2026);
  assert.equal(festivalYearBounds("ne", { adYear: "2034" }, "2026-12-28").year, 2090);
  assert.equal(festivalYearBounds("en", { bsYear: "9999" }, "2026-12-28").year, 2026);
});

test("a tithi at two sunrises keeps one Maha Ashtami date", () => {
  const rows = festivalsForYear(placeById("np-bagmati"), "2027-04-14", "2028-04-12");
  assert.deepEqual(rows.filter((row) => row.id === "maha-ashtami").map((row) => row.day), ["2027-10-07"]);
});
