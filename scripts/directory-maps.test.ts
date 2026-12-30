import assert from "node:assert/strict";
import test from "node:test";
import { cityDirectionsQuery, countLabel, directionsUrl, escapeHtml, mapCopy } from "../src/lib/maps";

test("directory map labels are translated", () => {
  assert.equal(mapCopy("en").list, "List");
  assert.equal(mapCopy("en").map, "Map");
  assert.equal(mapCopy("ne").list, "सूची");
  assert.equal(mapCopy("ne").map, "नक्सा");
  assert.equal(mapCopy("hi").list, "सूची");
  assert.equal(mapCopy("hi").map, "नक्शा");
  assert.equal(mapCopy("en").moreOnline("3"), "3 more available online");
});

test("directions stay at city level", () => {
  assert.equal(cityDirectionsQuery({ city: "Etna", region: "Ohio", country: "United States" }), "Etna, Ohio, United States");
  assert.equal(directionsUrl("Etna, Ohio, United States").includes("112"), false);
  assert.equal(escapeHtml(`A <b> & "c"`), "A &lt;b&gt; &amp; &quot;c&quot;");
  assert.equal(countLabel(3, "ne"), "३");
});
