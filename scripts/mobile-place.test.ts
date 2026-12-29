import assert from "node:assert/strict";
import test from "node:test";
import { nearestPlace } from "../src/lib/places";

test("device coordinates resolve to the nearest listed Patro place", () => {
  assert.equal(nearestPlace(39.966687, -82.734094).id, "etna-oh");
  assert.equal(nearestPlace(27.7172, 85.324).id.startsWith("np-"), true);
});
