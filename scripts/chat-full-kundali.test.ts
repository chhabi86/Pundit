import assert from "node:assert/strict";
import test from "node:test";
import { answerChat } from "../src/lib/chat-ai";
import { chatChart } from "../src/lib/chat-chart";

const chart = chatChart("2003-06-01", "13:00", "us-ak");

test("the chat kundali carries the downloadable chart fields", () => {
  const kundali = chart.kundali;
  assert.equal(kundali.birth.date, "2003-06-01");
  assert.equal(kundali.birth.time, "13:00");
  assert.match(kundali.birth.place, /Alaska/);
  assert.ok(kundali.birth.timeZone);
  assert.equal(typeof kundali.birth.utcOffsetMinutes, "number");
  assert.equal(typeof kundali.birth.ayanamsa, "number");
  assert.equal(kundali.lagna.sign, "Leo");
  assert.equal(typeof kundali.lagna.degree, "number");
  assert.ok(kundali.lagna.nakshatra);
  assert.ok(kundali.lagna.pada >= 1 && kundali.lagna.pada <= 4);
  assert.equal(kundali.grahas.length, 9);
  for (const graha of kundali.grahas) {
    assert.ok(graha.sign);
    assert.equal(typeof graha.degree, "number");
    assert.ok(graha.house >= 1 && graha.house <= 12);
    assert.ok(graha.moonHouse >= 1 && graha.moonHouse <= 12);
    assert.ok(graha.nakshatra);
    assert.ok(graha.pada >= 1 && graha.pada <= 4);
    assert.equal(typeof graha.retrograde, "boolean");
    assert.equal(typeof graha.combust, "boolean");
    assert.ok(graha.dignity);
    assert.ok(Array.isArray(graha.lordships));
  }
  assert.equal(kundali.houses.length, 12);
  assert.ok(kundali.houses.every((house) => house.sign && house.lord && Array.isArray(house.occupants)));
  assert.equal(kundali.aspects.length, 9);
  assert.ok(kundali.charts.lagna.length === 12);
  assert.ok(kundali.charts.rashi.length === 12);
  assert.ok(kundali.charts.drekkana.length === 12);
  assert.ok(kundali.charts.navamsha.length === 12);
  assert.ok(kundali.cheena?.tithi);
  assert.ok(kundali.cheena?.nakshatra);
  assert.ok(kundali.cheena?.yoga);
  assert.ok(kundali.cheena?.karana);
  assert.ok(kundali.cheena?.gana);
  assert.ok(kundali.cheena?.nadi);
  assert.ok(kundali.cheena?.yoni);
  assert.ok(kundali.cheena?.varna);
  assert.equal(kundali.dasha.mahadashas.length, 9);
  assert.equal(kundali.dasha.currentMahadasha.lord, "guru");
  assert.equal(kundali.dasha.currentAntardasha.lord, "budha");
  assert.ok(kundali.dasha.currentPratyantar.lord);
  assert.ok(kundali.yogas);
  assert.equal(kundali.gochar.grahas.length, 9);
  assert.ok(kundali.gochar.asOf);
  assert.ok(kundali.gochar.grahas.every((graha) => graha.houseFromLagna >= 1 && graha.houseFromMoon >= 1));
});

test("a career question sends the whole kundali and does not use the refusal line", async () => {
  process.env.GROK_API_KEY = "test-key-not-real";
  const originalFetch = globalThis.fetch;
  let body = "";
  globalThis.fetch = async (_target, options) => {
    body = String(options?.body);
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "Your tenth house and its lord describe the career pattern in this chart." }] }],
    });
  };
  try {
    const answer = await answerChat({
      question: "how is my career?",
      history: [{ role: "user", content: "what is my current dasa" }],
      chart,
      lang: "en",
    });
    assert.match(answer.text, /career/);
    assert.match(body, /kundali/);
    assert.match(body, /houses/);
    assert.match(body, /navamsha/);
    assert.match(body, /cheena/);
    assert.match(body, /currentPratyantar/);
    assert.match(body, /As per your kundali/);
    assert.match(body, /favorable, mixed, or unfavorable/);
    assert.doesNotMatch(body, /3 to 5 plain sentences/);
    assert.match(body, /"max_output_tokens":1200/);
    assert.match(body, /gochar/);
    assert.match(body, /what is my current dasa/);
    assert.match(body, /how is my career/);
    assert.match(body, /Never say that no reliable basis was found/);
    assert.doesNotMatch(body, /fallbackFacts/);
    assert.doesNotMatch(body, /does not give a separate result/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
