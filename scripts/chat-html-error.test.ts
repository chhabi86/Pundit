import assert from "node:assert/strict";
import test from "node:test";
import { readChatJson } from "../src/lib/chat-http";
import { chatChart } from "../src/lib/chat-chart";

const unavailable = "The chat service is temporarily unavailable. Please try again.";

test("an HTML chat error page becomes a friendly message instead of a JSON parse crash", async () => {
  const response = new Response("<!DOCTYPE html><html><head><title>404: This page could not be found.</title></head><body>missing</body></html>", {
    status: 504,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
  await assert.rejects(
    () => readChatJson(response, unavailable),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      assert.equal(error.message, unavailable);
      assert.doesNotMatch(error.message, /Unexpected token|DOCTYPE|is not valid JSON/);
      assert.equal((error as { status?: number }).status, 504);
      return true;
    },
  );
});

test("a Cloudflare timeout HTML page is not shown as a JSON syntax error", async () => {
  const response = new Response("<!DOCTYPE html><title>mandavpanchang.com | 524: A timeout occurred</title>", {
    status: 524,
    headers: { "content-type": "text/html" },
  });
  await assert.rejects(() => readChatJson(response, unavailable), { message: unavailable });
});

test("a JSON chat error still shows the server message", async () => {
  const response = Response.json({ error: "Please sign in." }, { status: 401 });
  await assert.rejects(() => readChatJson(response, unavailable), { message: "Please sign in." });
});

test("OpenAI falls back to Grok when the first provider fails", async () => {
  const previousFetch = globalThis.fetch;
  const previousDeployment = process.env.MANDAV_DEPLOYMENT;
  const previousProvider = process.env.CHAT_PROVIDER;
  const previousOpenAi = process.env.OPENAI_API_KEY;
  const previousGrok = process.env.GROK_API_KEY;
  process.env.MANDAV_DEPLOYMENT = "dev";
  process.env.CHAT_PROVIDER = "openai";
  process.env.OPENAI_API_KEY = "test-openai-key";
  process.env.GROK_API_KEY = "test-grok-key";
  const urls: string[] = [];
  globalThis.fetch = async (target) => {
    const url = String(target);
    urls.push(url);
    if (url.includes("openai.com")) {
      return Response.json({
        error: { type: "insufficient_quota", code: "insufficient_quota", message: "You exceeded your current quota." },
      }, { status: 429 });
    }
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "The current dasha is the stronger period." }] }],
    });
  };
  try {
    const { answerChat } = await import("../src/lib/chat-ai");
    const answer = await answerChat({
      question: "When is the best period of my life time.?",
      history: [],
      chart: chatChart("1994-04-14", "06:30", "in-ka"),
      lang: "en",
      hosts: ["bajgain-jotish-dev.apps.grok.bot"],
    });
    assert.deepEqual(urls, ["https://api.openai.com/v1/responses", "https://api.grok.com/v1/responses"]);
    assert.equal(answer.provider, "grok");
    assert.match(answer.text, /stronger period/);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousDeployment === undefined) delete process.env.MANDAV_DEPLOYMENT;
    else process.env.MANDAV_DEPLOYMENT = previousDeployment;
    if (previousProvider === undefined) delete process.env.CHAT_PROVIDER;
    else process.env.CHAT_PROVIDER = previousProvider;
    if (previousOpenAi === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousOpenAi;
    if (previousGrok === undefined) delete process.env.GROK_API_KEY;
    else process.env.GROK_API_KEY = previousGrok;
  }
});

test("the chat message route still returns JSON when the handler throws", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  const { POST } = await import("../src/app/api/chat/message/route");
  const response = await POST(new Request("http://localhost/api/chat/message", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "When is the best period of my life time.?", lang: "en" }),
  }));
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);
  const payload = await response.json() as { error?: string };
  assert.equal(typeof payload.error, "string");
  assert.doesNotMatch(JSON.stringify(payload), /<!DOCTYPE/);
});
