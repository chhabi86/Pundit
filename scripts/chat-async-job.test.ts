import assert from "node:assert/strict";
import test from "node:test";
import { chatChart } from "../src/lib/chat-chart";
import { compactChatInput, CHAT_CONTEXT_LIMIT } from "../src/lib/chat-ai";

test("a large chat context is compacted before it is sent", () => {
  const compacted = compactChatInput({
    question: "What is my lagna?",
    resolvedQuestion: "What is my lagna?",
    history: Array.from({ length: 10 }, (_, index) => ({ role: index % 2 ? "assistant" as const : "user" as const, content: "x".repeat(400) })),
    kundali: { note: "chart" },
    dignity: [],
    bookResults: ["result"],
    bookPages: [{ pdfPage: 12, text: "passage ".repeat(4000) }],
  });
  assert.ok(compacted.length <= CHAT_CONTEXT_LIMIT);
  assert.match(compacted, /What is my lagna/);
});

test("chat POST returns a job id before the model answers, and the poll returns JSON", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  process.env.GROK_API_KEY = "test-key-not-real";
  delete process.env.OPENAI_API_KEY;
  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { POST: verify } = await import("../src/app/api/chat/auth/verify/route");
  const { POST: save } = await import("../src/app/api/chat/route");
  const { POST: message } = await import("../src/app/api/chat/message/route");
  const { GET: poll } = await import("../src/app/api/chat/message/[jobId]/route");
  const { runChatJob } = await import("../src/lib/chat-job");
  const { listChatCodeOutbox } = await import("../src/lib/chat-auth");
  const email = `async-job-${Date.now()}@example.invalid`;
  assert.equal((await requestCode(new Request("http://localhost/api/chat/auth/request", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email }),
  }))).status, 200);
  const delivery = (await listChatCodeOutbox()).find((entry) => entry.email === email);
  assert.ok(delivery);
  const signedIn = await verify(new Request("http://localhost/api/chat/auth/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, code: delivery.delivery_code }),
  }));
  const cookie = signedIn.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  assert.equal((await save(new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ date: "1994-04-14", time: "06:30", placeId: "np-bagmati", consent: true }),
  }))).status, 200);

  let release: (() => void) | undefined;
  const held = new Promise<void>((resolve) => { release = resolve; });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    await held;
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "Your lagna is Leo." }] }],
    });
  };
  try {
    const startedAt = Date.now();
    const reply = await message(new Request("http://localhost/api/chat/message", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ question: "What is my lagna?", lang: "en" }),
    }));
    assert.ok(Date.now() - startedAt < 1500);
    assert.match(reply.headers.get("content-type") ?? "", /application\/json/);
    const started = await reply.json() as { jobId: string; status: string; answer?: string };
    assert.equal(started.status, "pending");
    assert.equal(started.answer, undefined);
    const pending = await poll(
      new Request(`http://localhost/api/chat/message/${started.jobId}`, { headers: { cookie } }),
      { params: Promise.resolve({ jobId: started.jobId }) },
    );
    assert.match(pending.headers.get("content-type") ?? "", /application\/json/);
    const pendingBody = await pending.json() as { status: string };
    assert.ok(pendingBody.status === "pending" || pendingBody.status === "running");
    release?.();
    await runChatJob(started.jobId);
    let answer = "";
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const done = await poll(
        new Request(`http://localhost/api/chat/message/${started.jobId}`, { headers: { cookie } }),
        { params: Promise.resolve({ jobId: started.jobId }) },
      );
      const payload = await done.json() as { status: string; answer?: string };
      if (payload.status === "done") {
        answer = payload.answer ?? "";
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    assert.match(answer, /Leo/);
  } finally {
    release?.();
    globalThis.fetch = originalFetch;
  }
});

test("an OpenAI quota error falls back to Grok immediately when the Grok key exists", async () => {
  const previousFetch = globalThis.fetch;
  const previousProvider = process.env.CHAT_PROVIDER;
  const previousOpenAi = process.env.OPENAI_API_KEY;
  const previousGrok = process.env.GROK_API_KEY;
  process.env.CHAT_PROVIDER = "openai";
  process.env.OPENAI_API_KEY = "test-openai-key";
  process.env.GROK_API_KEY = "test-grok-key";
  const urls: string[] = [];
  globalThis.fetch = async (target) => {
    const url = String(target);
    urls.push(url);
    if (url.includes("openai.com")) {
      return Response.json({ error: { type: "insufficient_quota", code: "insufficient_quota", message: "You exceeded your current quota." } }, { status: 429 });
    }
    return Response.json({ output: [{ type: "message", content: [{ type: "output_text", text: "Grok answered after the quota error." }] }] });
  };
  try {
    const { answerChat } = await import("../src/lib/chat-ai");
    const answer = await answerChat({
      question: "What is my current graha?",
      history: [],
      chart: chatChart("1994-04-14", "06:30", "np-bagmati"),
      lang: "ne",
      hosts: ["bajgain-jotish-dev.apps.grok.bot"],
    });
    assert.deepEqual(urls, ["https://api.openai.com/v1/responses", "https://api.grok.com/v1/responses"]);
    assert.equal(answer.provider, "grok");
    assert.match(answer.text, /Grok answered/);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousProvider === undefined) delete process.env.CHAT_PROVIDER;
    else process.env.CHAT_PROVIDER = previousProvider;
    if (previousOpenAi === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousOpenAi;
    if (previousGrok === undefined) delete process.env.GROK_API_KEY;
    else process.env.GROK_API_KEY = previousGrok;
  }
});

test("a Nepali sign-in error is returned in Nepali", async () => {
  const { POST } = await import("../src/app/api/chat/message/route");
  const response = await POST(new Request("http://localhost/api/chat/message?lang=ne", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "मेरो हालको ग्रह के हो?", lang: "ne" }),
  }));
  assert.equal(response.status, 401);
  const payload = await response.json() as { error: string };
  assert.equal(payload.error, "कृपया साइन इन गर्नुहोस्।");
});

test("a Nepali chat error stays in Nepali", async () => {
  const { chatError, chatRequestLang } = await import("../src/lib/chat-errors");
  assert.equal(chatRequestLang(new Request("http://localhost/api/chat/message?lang=ne")), "ne");
  assert.match(chatError("ne", "credits"), /क्रेडिट/);
  assert.doesNotMatch(chatError("ne", "credits"), /AI credits/);
  assert.match(chatError("hi", "signIn"), /साइन इन/);
});

test("fallback runs only while the shared time budget remains", async () => {
  const previousFetch = globalThis.fetch;
  const previousBudget = process.env.CHAT_GENERATION_BUDGET_MS;
  const previousProvider = process.env.CHAT_PROVIDER;
  const previousOpenAi = process.env.OPENAI_API_KEY;
  const previousGrok = process.env.GROK_API_KEY;
  process.env.CHAT_PROVIDER = "openai";
  process.env.OPENAI_API_KEY = "test-openai-key";
  process.env.GROK_API_KEY = "test-grok-key";
  process.env.CHAT_GENERATION_BUDGET_MS = "20";
  const urls: string[] = [];
  globalThis.fetch = async (target) => {
    urls.push(String(target));
    await new Promise((resolve) => setTimeout(resolve, 40));
    return Response.json({ error: { type: "insufficient_quota", message: "quota" } }, { status: 429 });
  };
  try {
    const { answerChat } = await import("../src/lib/chat-ai");
    await assert.rejects(() => answerChat({
      question: "What is my lagna?",
      history: [],
      chart: chatChart("1994-04-14", "06:30", "np-bagmati"),
      lang: "en",
      hosts: ["bajgain-jotish-dev.apps.grok.bot"],
    }));
    assert.deepEqual(urls, ["https://api.openai.com/v1/responses"]);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousBudget === undefined) delete process.env.CHAT_GENERATION_BUDGET_MS;
    else process.env.CHAT_GENERATION_BUDGET_MS = previousBudget;
    if (previousProvider === undefined) delete process.env.CHAT_PROVIDER;
    else process.env.CHAT_PROVIDER = previousProvider;
    if (previousOpenAi === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousOpenAi;
    if (previousGrok === undefined) delete process.env.GROK_API_KEY;
    else process.env.GROK_API_KEY = previousGrok;
  }
});
