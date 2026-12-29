import assert from "node:assert/strict";
import test from "node:test";
import { eclipseBadge, eclipseContactLabel, eclipseDurationLabel, eclipseTitle, eclipsesForMonth } from "../src/lib/jyotish/eclipse";
import { placeById } from "../src/lib/places";

test("March 2026 has a total lunar eclipse", () => {
  const rows = eclipsesForMonth("2026-03-01", "2026-03-31", placeById("np-bagmati"));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].body, "lunar");
  assert.equal(rows[0].kind, "total");
  assert.equal(rows[0].peakDay, "2026-03-03");
  assert.equal(rows[0].visibleLocally, true);
  assert.match(eclipseTitle(rows[0], "ne"), /चन्द्रग्रहण · खग्रास · दृश्य/);
  assert.equal(eclipseBadge(rows[0], "en"), "Lunar Eclipse");
  assert.ok(rows[0].endUtc.getTime() > rows[0].startUtc.getTime());
  assert.ok(rows[0].markStartDay <= rows[0].startDay);
  assert.ok(rows[0].markEndDay >= rows[0].endDay);
});

test("August 2026 has a solar eclipse and a lunar eclipse", () => {
  const kathmandu = eclipsesForMonth("2026-08-01", "2026-08-31", placeById("np-bagmati"));
  const ohio = eclipsesForMonth("2026-08-01", "2026-08-31", placeById("etna-oh"));
  const solar = kathmandu.find((row) => row.body === "solar");
  const lunar = kathmandu.find((row) => row.body === "lunar");
  assert.ok(solar);
  assert.ok(lunar);
  assert.equal(solar?.kind, "total");
  assert.equal(solar?.visibleLocally, false);
  assert.equal(solar?.bounds, "global");
  assert.ok((solar?.endUtc.getTime() ?? 0) - (solar?.startUtc.getTime() ?? 0) > 30 * 60_000);
  assert.match(eclipseContactLabel(solar!, false, "en"), /^Estimated global · /);
  assert.match(eclipseContactLabel(solar!, true, "ne"), /^अनुमानित विश्वव्यापी · /);
  assert.match(eclipseDurationLabel(solar!, "en"), /^Estimated global · /);
  assert.match(eclipseTitle(solar!, "ne"), /सूर्यग्रहण · खग्रास · अदृश्य/);
  assert.match(eclipseTitle(solar!, "en"), /Solar Eclipse · Total · Not visible locally/);
  assert.equal(lunar?.kind, "partial");
  const ohioSolar = ohio.find((row) => row.body === "solar");
  assert.equal(ohioSolar?.visibleLocally, true);
  assert.equal(ohioSolar?.bounds, "local");
  assert.equal(ohioSolar?.kind, "partial");
  assert.notEqual(solar?.startClock, ohioSolar?.startClock);
  assert.doesNotMatch(eclipseContactLabel(ohioSolar!, false, "en"), /Estimated global|Timings unavailable/);
});

test("a later place reuses the same estimated global solar bounds", () => {
  const first = eclipsesForMonth("2026-08-01", "2026-08-31", placeById("np-bagmati")).find((row) => row.body === "solar");
  const second = eclipsesForMonth("2026-08-01", "2026-08-15", placeById("np-koshi")).find((row) => row.body === "solar");
  assert.ok(first);
  assert.ok(second);
  assert.equal(first?.visibleLocally, false);
  assert.equal(second?.visibleLocally, false);
  assert.equal(first?.startUtc.toISOString(), second?.startUtc.toISOString());
  assert.equal(first?.endUtc.toISOString(), second?.endUtc.toISOString());
});

test("December 2026 has no eclipse row", () => {
  assert.deepEqual(eclipsesForMonth("2026-12-01", "2026-12-31", placeById("np-bagmati")), []);
  assert.deepEqual(eclipsesForMonth("2026-12-01", "2026-12-31", placeById("etna-oh")), []);
});

test("eclipse local clocks follow the selected place timezone", () => {
  const kathmandu = eclipsesForMonth("2026-03-01", "2026-03-31", placeById("np-bagmati"))[0];
  const ohio = eclipsesForMonth("2026-03-01", "2026-03-31", placeById("etna-oh"))[0];
  assert.equal(kathmandu.peakUtc.toISOString(), ohio.peakUtc.toISOString());
  assert.notEqual(kathmandu.startClock, ohio.startClock);
});
