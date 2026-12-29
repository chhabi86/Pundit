import assert from "node:assert/strict";
import test from "node:test";
import { VERIFIED_TEMPLES } from "../src/lib/verified-temples";

test("the weekly OpenStreetMap temples are curated once, including both Jafferabad Maroti Mandirs", () => {
  const added = VERIFIED_TEMPLES.filter((temple) => temple.source === "osm");
  assert.equal(added.length, 88);
  assert.equal(new Set(added.map((temple) => temple.id)).size, 88);
  const maroti = added.filter((temple) => temple.name === "Maroti Mandir" && temple.city.startsWith("Jafferabad"));
  assert.equal(maroti.length, 2);
  assert.notEqual(maroti[0]?.id, maroti[1]?.id);
  const kollam = added.filter((temple) => temple.city === "Kollam" && temple.state === "Kerala" && temple.country === "India");
  assert.ok(kollam.length >= 10);
  for (const temple of added) {
    assert.equal(temple.address, "");
    assert.equal(temple.phone, null);
    assert.equal(temple.website, null);
    assert.match(temple.osmUrl, /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/);
    assert.equal(Number.isFinite(temple.latitude), true);
    assert.equal(Number.isFinite(temple.longitude), true);
  }
});
