import assert from "node:assert/strict";
import test from "node:test";
import { localToUtc } from "../src/lib/localtime";
import { currentRashifalDay, localHourInZone, rashifalDayForZone } from "../src/lib/rashifal";
import { placeById } from "../src/lib/places";

const zones = [
  { zone: "America/New_York", placeId: "etna-oh" },
  { zone: "Asia/Kathmandu", placeId: "np-bagmati" },
] as const;

for (const item of zones) {
  test(`${item.zone} keeps yesterday at 05:59 local and rolls over at 06:00`, () => {
    const before = localToUtc("2026-12-24", "05:59", item.zone);
    const atSix = localToUtc("2026-12-24", "06:00", item.zone);
    const place = placeById(item.placeId);

    assert.equal(place.timeZone, item.zone);
    assert.equal(localHourInZone(item.zone, before), 5);
    assert.equal(localHourInZone(item.zone, atSix), 6);
    assert.equal(rashifalDayForZone(item.zone, before), "2026-12-23");
    assert.equal(rashifalDayForZone(item.zone, atSix), "2026-12-24");
    assert.equal(currentRashifalDay(place, before), "2026-12-23");
    assert.equal(currentRashifalDay(place, atSix), "2026-12-24");
  });
}

test("the same instant can be a different rashifal day in New York and Kathmandu", () => {
  // 06:00 in Kathmandu is still the previous evening in New York.
  const kathmanduSix = localToUtc("2026-12-24", "06:00", "Asia/Kathmandu");
  assert.equal(rashifalDayForZone("Asia/Kathmandu", kathmanduSix), "2026-12-24");
  assert.equal(rashifalDayForZone("America/New_York", kathmanduSix), "2026-12-23");
});
