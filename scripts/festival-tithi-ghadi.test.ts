import assert from "node:assert/strict";
import test from "node:test";
import { festivalTiming } from "../src/lib/jyotish/festival-timings";
import { festivalsForYear } from "../src/lib/jyotish/major-festivals";
import { ghadiPala, panchangForDay, sunriseTithiEnd } from "../src/lib/jyotish/panchang";
import { addDays } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

function ghadiFromPatro(day: string, placeId: string) {
  const place = placeById(placeId);
  const panel = panchangForDay(day, place);
  const match = panel.tithiEndsGhadi.match(/^(\d+) ghadi (\d+) pala$/);
  assert.ok(match, panel.tithiEndsGhadi);
  return { ghadi: Number(match[1]), pala: Number(match[2]), tithi: panel.tithiEn };
}

test("festival tithi ghadi-pala matches the Patro panel for Akshaya Tritiya and nearby days", () => {
  for (const placeId of ["etna-oh", "np-bagmati"]) {
    const place = placeById(placeId);
    const rows = festivalsForYear(place, "2026-01-01", "2026-12-31");
    const samples = ["akshaya", "ram-navami", "dashami"].map((id) => rows.find((row) => row.id === id)!);
    for (const row of samples) {
      const timing = festivalTiming(place, row, "en");
      const sunrise = sunriseTithiEnd(row.day, place);
      if (row.tithi === sunrise.tithi) {
        const patro = ghadiFromPatro(row.day, placeId);
        const span = ghadiPala(sunrise.sunrise, sunrise.end);
        assert.equal(span.ghadi, patro.ghadi, `${placeId} ${row.id} ghadi`);
        assert.equal(span.pala, patro.pala, `${placeId} ${row.id} pala`);
        if (sunrise.end.getTime() <= sunriseTithiEnd(row.day, place).sunrise.getTime()) {
          assert.fail("tithi end should be after sunrise");
        }
        const next = sunriseTithiEnd(addDays(row.day, 1), place);
        if (sunrise.end.getTime() <= next.sunrise.getTime()) {
          assert.match(timing.tithiSpan, new RegExp(`${span.ghadi} ghadi ${span.pala} pala`));
        } else {
          assert.match(timing.tithiSpan, /full day/);
          const nextPatro = ghadiFromPatro(addDays(row.day, 1), placeId);
          assert.match(timing.tithiSpan, new RegExp(`${nextPatro.ghadi} ghadi ${nextPatro.pala} pala`));
        }
      } else {
        assert.match(timing.tithiSpan, /starts /);
      }
      const nepali = festivalTiming(place, row, "ne");
      assert.match(nepali.tithiSpan, /[०-९]/);
      assert.match(nepali.tithiSpan, /घडी/);
    }
  }
});
