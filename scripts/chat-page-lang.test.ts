import assert from "node:assert/strict";
import test from "node:test";
import { answerChat } from "../src/lib/chat-ai";
import { chatChart } from "../src/lib/chat-chart";
import { replyLanguage } from "../src/lib/chat-context";

const chart = chatChart("2003-06-01", "13:00", "us-ak");

test("the answer language follows the page language, not the question", () => {
  assert.equal(replyLanguage("what is my current dasa", "ne"), "ne");
  assert.equal(replyLanguage("मेरो दशा के हो?", "en"), "en");
  assert.equal(replyLanguage("मेरो दशा के हो?", "hi"), "hi");
});

test("an English question on a Nepali page asks for Nepali and Nepali digits", async () => {
  process.env.GROK_API_KEY = "test-key-not-real";
  const originalFetch = globalThis.fetch;
  let body = "";
  globalThis.fetch = async (_target, options) => {
    body = String(options?.body);
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "हाल गुरुको महादशा चलिरहेको छ।" }] }],
    });
  };
  try {
    const answer = await answerChat({
      question: "what is my current dasa",
      history: [{ role: "assistant", content: "The stronger window for marriage looks to be the Venus sub-period." }],
      chart,
      lang: "ne",
    });
    assert.match(body, /Always answer in Nepali/);
    assert.match(body, /overrides the question language/);
    assert.match(body, /Nepali Devanagari digits/);
    assert.match(body, /तपाईंको कुण्डली अनुसार/);
    assert.match(body, /do not predict a date of death/);
    assert.match(body, /do not give a medical or legal guarantee/);
    assert.doesNotMatch(body, /financial guarantee/);
    assert.match(answer.text, /[\u0900-\u097F]/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("a Nepali question on an English page asks for English and Latin digits", async () => {
  process.env.GROK_API_KEY = "test-key-not-real";
  const originalFetch = globalThis.fetch;
  let body = "";
  globalThis.fetch = async (_target, options) => {
    body = String(options?.body);
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "Jupiter mahadasha is current." }] }],
    });
  };
  try {
    await answerChat({ question: "मेरो हालको दशा के हो?", history: [], chart, lang: "en" });
    assert.match(body, /Always answer in English/);
    assert.match(body, /Latin digits/);
    assert.match(body, /As per your kundali/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("a Hindi page asks for Hindi and Devanagari digits", async () => {
  process.env.GROK_API_KEY = "test-key-not-real";
  const originalFetch = globalThis.fetch;
  let body = "";
  globalThis.fetch = async (_target, options) => {
    body = String(options?.body);
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "अभी गुरु की महादशा चल रही है।" }] }],
    });
  };
  try {
    const answer = await answerChat({ question: "what is my current dasa", history: [], chart, lang: "hi" });
    assert.match(body, /Always answer in Hindi/);
    assert.match(body, /Nepali Devanagari digits/);
    assert.match(body, /आपकी कुण्डली के अनुसार/);
    assert.match(answer.text, /[\u0900-\u097F]/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
