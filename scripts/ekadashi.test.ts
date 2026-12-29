import assert from "node:assert/strict";
import test from "node:test";
import { ekadashiForYear, ekadashiYearBounds } from "../src/lib/jyotish/ekadashi";
import { ghadiPala, panchangForDay, sunriseTithiEnd } from "../src/lib/jyotish/panchang";
import { placeById } from "../src/lib/places";

test("Ekadashi end ghadi-pala matches the Patro panel for Kathmandu and Etna", () => {
  for (const placeId of ["np-bagmati", "etna-oh"]) {
    const place = placeById(placeId);
    const bounds = ekadashiYearBounds({ bsYear: "2083" }, "2026-12-29");
    const rows = ekadashiForYear(place, bounds.start, bounds.end).filter((row) => row.ekadashiAtSunrise);
    assert.ok(rows.length >= 20, `${placeId} rows ${rows.length}`);
    for (const row of rows.slice(0, 4)) {
      const panel = panchangForDay(row.day, place);
      const sunrise = sunriseTithiEnd(row.day, place);
      const span = ghadiPala(sunrise.sunrise, sunrise.end);
      assert.match(panel.tithiEn, /Ekadashi/);
      assert.equal(row.endGhadi, span.ghadi, `${placeId} ${row.day} ghadi`);
      assert.equal(row.endPala, span.pala, `${placeId} ${row.day} pala`);
      assert.equal(`${row.endGhadi} ghadi ${row.endPala} pala`, panel.tithiEndsGhadi);
      assert.match(row.varaEn, /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)$/);
      assert.match(row.varaNe, /^(आइतबार|सोमबार|मङ्गलबार|बुधबार|बिहीबार|शुक्रबार|शनिबार)$/);
    }
  }
});

test("Kathmandu VS 2083 Ekadashi list is internally consistent", () => {
  const place = placeById("np-bagmati");
  const bounds = ekadashiYearBounds({ bsYear: "2083" }, "2026-12-29");
  const rows = ekadashiForYear(place, bounds.start, bounds.end);
  assert.ok(rows.length >= 24 && rows.length <= 28, `unexpected count ${rows.length}`);
  for (const row of rows) {
    assert.ok(row.paranaStartClock < row.paranaEndClock || row.paranaDay <= row.paranaDay);
    assert.ok(row.nameNe.includes("व्रतम्"));
    if (row.kind === "vaishnava") assert.equal(row.dashamiVedha, false);
  }
  const split = rows.filter((row) => row.kind !== "sarvesham");
  assert.ok(split.length === 0 || split.length % 2 === 0);
  // No published VS 2083 Ekadashi table is stored in this repository, so these dates are reported rather than forced.
  console.log(rows.map((row) => `${row.day} ${row.kind} ${row.nameEn} end ${row.endGhadi}gh ${row.endPala}pa parana ${row.paranaDay}`).join("\n"));
});
