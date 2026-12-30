import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { POST as kundli } from "../src/app/api/kundli/route";
import { POST as matching } from "../src/app/api/matching/route";
import { collectCalculationSnapshots, stable } from "./calculation-snapshot";

test("calculation snapshots match the frozen outputs", async () => {
  const frozen = JSON.parse(await readFile("scripts/fixtures/calculation-snapshots.json", "utf8")) as unknown;
  const current = collectCalculationSnapshots();
  assert.deepEqual(stable(current), stable(frozen));
});

test("kundli and matching reject missing or invalid birth details", async () => {
  const kundliMissing = await kundli(new Request("http://localhost/api/kundli", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ date: "", time: "", placeId: "etna-oh" }),
  }));
  assert.equal(kundliMissing.status, 400);

  const kundliPlace = await kundli(new Request("http://localhost/api/kundli", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ date: "1994-04-14", time: "06:30", placeId: "not-a-place" }),
  }));
  assert.equal(kundliPlace.status, 400);

  const matchingBad = await matching(new Request("http://localhost/api/matching", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      groom: { date: "1994-04-14", time: "25:00", placeId: "np-bagmati" },
      bride: { date: "1996-08-02", time: "11:15", placeId: "etna-oh" },
    }),
  }));
  assert.equal(matchingBad.status, 400);
});
