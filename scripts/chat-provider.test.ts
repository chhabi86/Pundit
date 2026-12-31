import assert from "node:assert/strict";
import test from "node:test";
import { chatProvider, openaiModel, parseModelText } from "../src/lib/chat-provider";

const previous = {
  deployment: process.env.MANDAV_DEPLOYMENT,
  provider: process.env.CHAT_PROVIDER,
  openai: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_CHAT_MODEL,
  worker: process.env.MANDAV_WORKER_SECRET,
};

function restore() {
  for (const [key, value] of [
    ["MANDAV_DEPLOYMENT", previous.deployment],
    ["CHAT_PROVIDER", previous.provider],
    ["OPENAI_API_KEY", previous.openai],
    ["OPENAI_CHAT_MODEL", previous.model],
    ["MANDAV_WORKER_SECRET", previous.worker],
  ] as const) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

test("dev uses OpenAI when the key is present, and Grok stays available", () => {
  try {
    delete process.env.MANDAV_WORKER_SECRET;
    delete process.env.CHAT_PROVIDER;
    process.env.MANDAV_DEPLOYMENT = "dev";
    process.env.OPENAI_API_KEY = "test-openai-key";
    assert.equal(chatProvider(["bajgain-jotish-dev.apps.grok.bot"]), "openai");
    process.env.CHAT_PROVIDER = "grok";
    assert.equal(chatProvider(["bajgain-jotish-dev.apps.grok.bot"]), "grok");
    process.env.CHAT_PROVIDER = "openai";
    delete process.env.OPENAI_API_KEY;
    assert.equal(chatProvider(["bajgain-jotish-dev.apps.grok.bot"]), "openai");
    delete process.env.CHAT_PROVIDER;
    assert.equal(chatProvider(["bajgain-jotish-dev.apps.grok.bot"]), "grok");
  } finally {
    restore();
  }
});

test("production uses OpenAI when the key is present, and CHAT_PROVIDER=grok switches back", () => {
  try {
    process.env.MANDAV_DEPLOYMENT = "production";
    process.env.MANDAV_WORKER_SECRET = "prod-worker";
    delete process.env.CHAT_PROVIDER;
    process.env.OPENAI_API_KEY = "test-openai-key";
    assert.equal(chatProvider(["bajgain-jotish.apps.grok.bot"]), "openai");
    assert.equal(chatProvider(["mandavpanchang.com"]), "openai");
    process.env.CHAT_PROVIDER = "grok";
    assert.equal(chatProvider(["bajgain-jotish.apps.grok.bot"]), "grok");
    delete process.env.CHAT_PROVIDER;
    delete process.env.OPENAI_API_KEY;
    assert.equal(chatProvider(["mandavpanchang.com"]), "grok");
  } finally {
    restore();
  }
});

test("an OpenAI chat call uses the Responses API and the configured model", async () => {
  const previousFetch = globalThis.fetch;
  const previousDeployment = process.env.MANDAV_DEPLOYMENT;
  const previousProvider = process.env.CHAT_PROVIDER;
  const previousKey = process.env.OPENAI_API_KEY;
  const previousModel = process.env.OPENAI_CHAT_MODEL;
  const previousGrok = process.env.GROK_API_KEY;
  process.env.MANDAV_DEPLOYMENT = "dev";
  process.env.CHAT_PROVIDER = "openai";
  process.env.OPENAI_API_KEY = "test-openai-key";
  delete process.env.GROK_API_KEY;
  delete process.env.OPENAI_CHAT_MODEL;
  let url = "";
  let body = "";
  let auth = "";
  globalThis.fetch = async (target, options) => {
    url = String(target);
    body = String(options?.body);
    auth = new Headers(options?.headers).get("authorization") ?? "";
    return Response.json({
      output: [
        { type: "reasoning", content: [{ type: "summary_text", text: "thinking" }] },
        { type: "message", content: [{ type: "output_text", text: "Per Jyotih Sara, Jupiter is exalted." }] },
      ],
    });
  };
  try {
    const { answerChat } = await import("../src/lib/chat-ai");
    const { chatChart } = await import("../src/lib/chat-chart");
    const answer = await answerChat({
      question: "what does my current dasha do?",
      history: [],
      chart: chatChart("2003-06-01", "13:00", "us-ak"),
      lang: "en",
      hosts: ["bajgain-jotish-dev.apps.grok.bot"],
    });
    assert.equal(url, "https://api.openai.com/v1/responses");
    assert.equal(auth, "Bearer test-openai-key");
    assert.doesNotMatch(body, /test-openai-key/);
    assert.match(body, /"model":"gpt-6.2-sol"/);
    assert.match(body, /"effort":"low"/);
    assert.equal(answer.text, "Per Jyotih Sara, Jupiter is exalted.");
    assert.equal(answer.provider, "openai");
    assert.equal(answer.model, "gpt-6.2-sol");
  } finally {
    globalThis.fetch = previousFetch;
    if (previousDeployment === undefined) delete process.env.MANDAV_DEPLOYMENT;
    else process.env.MANDAV_DEPLOYMENT = previousDeployment;
    if (previousProvider === undefined) delete process.env.CHAT_PROVIDER;
    else process.env.CHAT_PROVIDER = previousProvider;
    if (previousKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousKey;
    if (previousModel === undefined) delete process.env.OPENAI_CHAT_MODEL;
    else process.env.OPENAI_CHAT_MODEL = previousModel;
    if (previousGrok === undefined) delete process.env.GROK_API_KEY;
    else process.env.GROK_API_KEY = previousGrok;
  }
});

test("an OpenAI quota error keeps the error type and does not include the key", async () => {
  const previousFetch = globalThis.fetch;
  const previousDeployment = process.env.MANDAV_DEPLOYMENT;
  const previousProvider = process.env.CHAT_PROVIDER;
  const previousKey = process.env.OPENAI_API_KEY;
  const previousGrok = process.env.GROK_API_KEY;
  process.env.MANDAV_DEPLOYMENT = "dev";
  process.env.CHAT_PROVIDER = "openai";
  process.env.OPENAI_API_KEY = "test-openai-key";
  delete process.env.GROK_API_KEY;
  globalThis.fetch = async () => Response.json({
    error: { type: "insufficient_quota", code: "insufficient_quota", message: "You exceeded your current quota." },
  }, { status: 429 });
  try {
    const { answerChat, GrokRequestError } = await import("../src/lib/chat-ai");
    const { chatChart } = await import("../src/lib/chat-chart");
    await assert.rejects(
      () => answerChat({
        question: "what is my current dasa",
        history: [],
        chart: chatChart("2003-06-01", "13:00", "us-ak"),
        lang: "en",
        hosts: ["bajgain-jotish-dev.apps.grok.bot"],
      }),
      (error: unknown) => {
        assert.ok(error instanceof GrokRequestError);
        assert.equal(error.provider, "openai");
        assert.match(error.detail, /insufficient_quota/);
        assert.doesNotMatch(error.detail, /test-openai-key/);
        return true;
      },
    );
  } finally {
    globalThis.fetch = previousFetch;
    if (previousDeployment === undefined) delete process.env.MANDAV_DEPLOYMENT;
    else process.env.MANDAV_DEPLOYMENT = previousDeployment;
    if (previousProvider === undefined) delete process.env.CHAT_PROVIDER;
    else process.env.CHAT_PROVIDER = previousProvider;
    if (previousKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousKey;
    if (previousGrok === undefined) delete process.env.GROK_API_KEY;
    else process.env.GROK_API_KEY = previousGrok;
  }
});

test("OpenAI reply parsing reads Responses and Chat Completions shapes", () => {
  assert.equal(parseModelText({
    output: [
      { type: "reasoning", content: [{ type: "summary_text", text: "thinking" }] },
      { type: "message", content: [{ type: "output_text", text: "Jupiter mahadasha." }] },
    ],
  }), "Jupiter mahadasha.");
  assert.equal(parseModelText({ output_text: "From output_text." }), "From output_text.");
  assert.equal(parseModelText({
    choices: [{ message: { content: "From chat completions." } }],
  }), "From chat completions.");
  assert.equal(parseModelText({
    choices: [{ message: { content: [{ type: "text", text: "From content parts." }] } }],
  }), "From content parts.");
  delete process.env.OPENAI_CHAT_MODEL;
  assert.equal(openaiModel(), "gpt-6.2-sol");
  process.env.OPENAI_CHAT_MODEL = "gpt-6.2-sol";
  assert.equal(openaiModel(), "gpt-6.2-sol");
  restore();
});
