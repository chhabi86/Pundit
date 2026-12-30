import assert from "node:assert/strict";
import test from "node:test";
import { distanceKm } from "../src/lib/geo";
import { formatProviderDistance, listingSearchBucket, providerInArea, SEARCH_RADIUS_KM } from "../src/lib/provider-distance";

const columbus = { latitude: 39.9612, longitude: -82.9988 };
const etna = { latitude: 39.9573, longitude: -82.6818 };
const andhra = { latitude: 16.5062, longitude: 80.648 };

test("Etna is about 20 miles from Columbus and inside the 50 mile radius", () => {
  const km = distanceKm(columbus, etna);
  const miles = km * 0.621371;
  assert.equal(miles > 15 && miles < 25, true);
  assert.equal(km <= SEARCH_RADIUS_KM, true);
});

test("an Ohio provider does not match an Andhra Pradesh search", () => {
  const result = providerInArea(
    { city: "Etna", region: "Ohio", country: "United States", ...etna },
    { country: "India", state: "Andhra Pradesh", areaQuery: "", point: andhra },
  );
  assert.equal(result.match, false);
});

test("a Columbus area search keeps Columbus and Etna providers", () => {
  const search = { country: "United States", state: "Ohio", areaQuery: "Columbus", point: columbus };
  assert.equal(providerInArea({ city: "Columbus", region: "Ohio", country: "United States", ...columbus }, search).match, true);
  assert.equal(providerInArea({ city: "Etna", region: "Ohio", country: "United States", ...etna }, search).match, true);
});

test("a provider without a geocode matches only the same city, state, and country", () => {
  const search = { country: "United States", state: "Ohio", areaQuery: "Columbus", point: columbus };
  assert.equal(providerInArea({ city: "Columbus", region: "Ohio", country: "United States" }, search).match, true);
  assert.equal(providerInArea({ city: "Etna", region: "Ohio", country: "United States" }, search).match, false);
});

test("distance labels use miles in the United States", () => {
  assert.equal(formatProviderDistance(32.2, "United States", "en"), "20 mi away");
  assert.equal(formatProviderDistance(32.2, "India", "en"), "32 km away");
});

test("a virtual provider from another country is listed online, not nearby", () => {
  const search = { country: "India", state: "Andhra Pradesh", areaQuery: "", point: andhra };
  const ohio = { city: "Etna", region: "Ohio", country: "United States", offers_online: true, ...etna };
  assert.equal(listingSearchBucket(ohio, search).bucket, "online");
  assert.equal(listingSearchBucket({ ...ohio, offers_online: false }, search).bucket, "none");
});

test("a nearby virtual provider stays in the nearby list", () => {
  const search = { country: "United States", state: "Ohio", areaQuery: "Columbus", point: columbus };
  const etnaOnline = { city: "Etna", region: "Ohio", country: "United States", offers_online: true, ...etna };
  assert.equal(listingSearchBucket(etnaOnline, search).bucket, "nearby");
});
