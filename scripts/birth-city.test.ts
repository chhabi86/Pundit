import assert from "node:assert/strict";
import test from "node:test";
import { birthPlaceFromId, isKnownBirthPlace } from "../src/lib/birth-place";
import { searchCities } from "../src/lib/geonames-cities";
import { isKnownPlace } from "../src/lib/places";

const samples = [
  { placeId: "np-bagmati", query: "Kathmandu", geoname: "1283240", zone: "Asia/Kathmandu", ne: "काठमाडौं" },
  { placeId: "bt-samdrupjongkhar", query: "Samdrup", geoname: "1337388", zone: "Asia/Thimphu", ne: "Samdrup Jongkhar" },
  { placeId: "etna-oh", query: "Columbus", geoname: "4509177", zone: "America/New_York", ne: "Columbus" },
  { placeId: "in-ka", query: "Bengaluru", geoname: "1277333", zone: "Asia/Kolkata", ne: "बेङ्गलोर" },
];

test("city search finds the sample cities inside the selected state", () => {
  for (const sample of samples) {
    const hits = searchCities(sample.placeId, sample.query);
    assert.ok(hits.some((city) => city.id === sample.geoname), sample.query);
    assert.ok(hits.every((city) => city.timeZone === sample.zone || city.id !== sample.geoname));
  }
});

test("a selected city sets coordinates and the IANA offset for the birth date", () => {
  const kathmandu = birthPlaceFromId("city:1283240", "2024-01-15", "06:30", "ne");
  assert.ok(kathmandu);
  assert.equal(kathmandu.place.timeZone, "Asia/Kathmandu");
  assert.equal(kathmandu.utcOffsetMinutes, 345);
  assert.match(kathmandu.label, /काठमाडौं/);
  assert.ok(Math.abs(kathmandu.latitude - 27.70169) < 0.001);

  const columbus = birthPlaceFromId("city:4509177", "2024-01-15", "12:00");
  const columbusSummer = birthPlaceFromId("city:4509177", "2024-07-15", "12:00");
  assert.ok(columbus && columbusSummer);
  assert.equal(columbus.utcOffsetMinutes, -300);
  assert.equal(columbusSummer.utcOffsetMinutes, -240);

  const stateOnly = birthPlaceFromId("np-bagmati", "2024-01-15", "06:30");
  assert.ok(stateOnly);
  assert.equal(stateOnly.place.id, "np-bagmati");
  assert.equal(isKnownPlace("np-bagmati"), true);
  assert.equal(isKnownPlace("city:1283240"), false);
  assert.equal(isKnownBirthPlace("city:1283240"), true);
});

test("Nepali city search can match the alternate name", () => {
  const hits = searchCities("np-bagmati", "काठमाडौं");
  assert.ok(hits.some((city) => city.id === "1283240" && city.ne === "काठमाडौं"));
});
