import assert from "node:assert/strict";
import test from "node:test";
import { answerChat } from "../src/lib/chat-ai";
import { chatChart } from "../src/lib/chat-chart";
import { analyzeChart } from "../src/lib/jyotish/chat-analysis";
import { INDEX_GAPS } from "../src/lib/jyotish/jyotih-sara-sections";

const chart = chatChart("2003-06-01", "13:00", "us-ak");

test("the sample Leo chart records each graha's sign, house, and dignity", () => {
  assert.equal(chart.lagna.ne, "सिंह");
  assert.equal(chart.positions.find((item) => item.name === "Moon")?.signNe, "मिथुन");
  assert.equal(chart.dasha.mahadasha.start, "2021-11-01");
  assert.equal(chart.dasha.mahadasha.end, "2037-11-01");
  assert.equal(chart.dasha.antardasha.start, "2026-07-02");
  assert.equal(chart.dasha.antardasha.end, "2028-10-07");
  const analysis = analyzeChart(chart);
  assert.equal(analysis.grahas.length, 9);
  assert.equal(analysis.byId.guru.dignity, "uchcha");
  assert.equal(analysis.byId.guru.house, 12);
  assert.equal(analysis.byId.budha.house, 9);
  assert.equal(analysis.dasha.mutual, "shatru");
  assert.ok(INDEX_GAPS.some((gap) => /antardasha/i.test(gap)));
  assert.ok(INDEX_GAPS.some((gap) => /moolatrikona/i.test(gap)));
  assert.ok(INDEX_GAPS.some((gap) => /Guru dasha/.test(gap)));
});

test("what does this do sends the Jupiter and Mercury dasha facts to the model", async () => {
  const history = [
    { role: "user" as const, content: "what is my current dasa" },
    { role: "assistant" as const, content: "तपाईंको हालको महादशा गुरु र अन्तर्दशा बुध हो।" },
  ];
  process.env.GROK_API_KEY = "test-key-not-real";
  const originalFetch = globalThis.fetch;
  let body = "";
  globalThis.fetch = async (_target, options) => {
    body = String(options?.body);
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "Per Jyotih Sara, Jupiter mahadasha with Mercury antardasha brings wealth and grain." }] }],
    });
  };
  try {
    const answer = await answerChat({ question: "what does this do?", history, chart, lang: "ne" });
    assert.match(answer.text, /Jupiter mahadasha/);
    assert.match(answer.text, /Jyotih Sara/);
    assert.match(body, /uchcha/);
    assert.match(body, /navamsha/);
    assert.match(body, /currentPratyantar/);
    assert.match(body, /houseFromMoon/);
    assert.match(body, /Never say that no reliable basis was found/);
    assert.match(body, /Always answer in Nepali/);
    assert.match(body, /Nepali Devanagari digits/);
    assert.match(body, /तपाईंको कुण्डली अनुसार/);
    assert.match(body, /Do not add a closing line/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
