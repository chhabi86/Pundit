import assert from "node:assert/strict";
import test from "node:test";
import { addDays, localToUtc } from "../src/lib/localtime";
import { currentRashifalDay, localHourInZone, rashifalDayForZone } from "../src/lib/rashifal";
import { countriesInOrder, PLACES, placeById } from "../src/lib/places";

const zones = [
  { zone: "America/New_York", placeId: "etna-oh" },
  { zone: "Asia/Kathmandu", placeId: "np-bagmati" },
  { zone: "Asia/Thimphu", placeId: "bt-thimphu" },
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

test("Bhutan is listed with Thimphu first and all 20 dzongkhags", () => {
  const bhutan = PLACES.filter((place) => place.country === "Bhutan");
  assert.equal(countriesInOrder().length, 15);
  assert.equal(bhutan.length, 20);
  assert.equal(bhutan[0]?.id, "bt-thimphu");
  assert.equal(bhutan[0]?.countryNe, "भुटान");
  assert.ok(bhutan.every((place) => place.timeZone === "Asia/Thimphu"));
});

test("the same instant can be a different rashifal day in New York and Kathmandu", () => {
  // 06:00 in Kathmandu is still the previous evening in New York.
  const kathmanduSix = localToUtc("2026-12-24", "06:00", "Asia/Kathmandu");
  assert.equal(rashifalDayForZone("Asia/Kathmandu", kathmanduSix), "2026-12-24");
  assert.equal(rashifalDayForZone("America/New_York", kathmanduSix), "2026-12-23");
});

test("the Past days list covers yesterday back through seven days ago", () => {
  const today = "2026-12-31";
  const oldest = addDays(today, -7);
  const published = Array.from({ length: 14 }, (_, index) => addDays(today, -index));
  const listed = published.filter((day) => day < today && day >= oldest);
  assert.equal(oldest, "2026-12-24");
  assert.deepEqual(listed, ["2026-12-30", "2026-12-29", "2026-12-28", "2026-12-27", "2026-12-26", "2026-12-25", "2026-12-24"]);
  assert.equal(listed.includes("2026-12-18"), false);
  assert.equal(listed.includes("2026-12-23"), false);
});
