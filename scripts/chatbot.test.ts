import assert from "node:assert/strict";
import test from "node:test";
import { chatChart } from "../src/lib/chat-chart";
import { searchBook } from "../src/lib/chat-retrieval";

test("chat chart uses the existing kundali calculator and rejects bad birth times", () => {
  assert.throws(() => chatChart("2000-02-30", "12:00", "us-ny"), /valid birth/);
  assert.throws(() => chatChart("2024-03-10", "02:30", "us-ny"), /ambiguous or does not exist/);
  const chart = chatChart("1994-04-14", "06:30", "np-bagmati");
  assert.ok(chart.positions.length > 0);
  assert.match(chart.summary, /Lagna:/);
  assert.ok(chart.china);
});

test("book retrieval returns relevant PDF pages", () => {
  const found = searchBook("गोचरफलम् सूर्य");
  assert.ok(found.length > 0);
  assert.ok(found.some((page) => page.text.includes("सूर्य")));
});

test("chat answers through Grok, keeps the key off the request body, and uses Devanagari digits", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  process.env.GROK_API_KEY = "test-key-not-real";
  process.env.GROK_CHAT_MODEL = "grok-4.3";
  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { POST: verify } = await import("../src/app/api/chat/auth/verify/route");
  const { POST: reset } = await import("../src/app/api/chat/auth/reset/route");
  const { POST } = await import("../src/app/api/chat/route");
  const { POST: message } = await import("../src/app/api/chat/message/route");
  const { listChatCodeOutbox } = await import("../src/lib/chat-auth");
  const email = `chat-test-${Date.now()}@example.invalid`;
  const json = (body: object, cookie = "") => new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify(body),
  });
  assert.equal((await requestCode(json({ email }))).status, 200);
  const delivery = (await listChatCodeOutbox()).find((entry) => entry.email === email);
  assert.ok(delivery);
  assert.equal((await reset(json({ email }))).status, 200);
  assert.equal((await verify(json({ email, code: delivery.delivery_code }))).status, 400);
  assert.equal((await requestCode(json({ email }))).status, 200);
  const fresh = (await listChatCodeOutbox()).find((entry) => entry.email === email);
  assert.ok(fresh);
  delivery.delivery_code = fresh.delivery_code;
  const signedIn = await verify(json({ email, code: delivery.delivery_code }));
  assert.equal(signedIn.status, 200);
  const cookie = signedIn.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  assert.equal((await POST(json({ date: "1994-04-14", time: "06:30", placeId: "np-bagmati", consent: true }, cookie))).status, 200);
  const page = searchBook("गोचरफलम् सूर्य")[0].page;
  const originalFetch = globalThis.fetch;
  const calls: { url: string; body: string; auth: string }[] = [];
  globalThis.fetch = async (target, options) => {
    const headers = new Headers(options?.headers);
    calls.push({ url: String(target), body: String(options?.body), auth: headers.get("authorization") ?? "" });
    const text = calls.length === 1
      ? "Search terms:\n```json\n{\"keywords\":\"गोचरफलम् सूर्य\",\"needsBook\":true}\n```"
      : `लग्न 1 मा छ। [PDF p. ${page}]`;
    return Response.json({
      status: "completed",
      output: [
        { type: "reasoning", summary: [{ type: "summary_text", text: "thinking" }] },
        { type: "message", role: "assistant", content: [{ type: "output_text", text }] },
      ],
    });
  };
  try {
    const reply = await message(json({ question: "मेरो लग्न के हो?", lang: "ne" }, cookie));
    assert.equal(reply.status, 200);
    const payload = await reply.json() as { answer: string };
    assert.match(payload.answer, /१/);
    assert.doesNotMatch(payload.answer, /[0-9]/);
    assert.equal(calls.length, 2);
    assert.ok(calls.every((call) => call.url === "https://api.grok.com/v1/responses"));
    assert.ok(calls.every((call) => call.auth === "Bearer test-key-not-real"));
    assert.ok(calls.every((call) => call.body.includes("grok-4.3")));
    assert.ok(calls.every((call) => !call.body.includes("test-key-not-real")));
    assert.ok(calls[1].body.includes("Nepali"));
    assert.ok(calls[1].body.includes("Lagna:"));
    const tooLong = await message(json({ question: "क".repeat(1001), lang: "ne" }, cookie));
    assert.equal(tooLong.status, 400);
    globalThis.fetch = async () => Response.json({ code: "personal-team-blocked:spending-limit", error: "You have run out of credits" }, { status: 402 });
    const unpaid = await message(json({ question: "मेरो लग्न के हो?", lang: "ne" }, cookie));
    assert.equal(unpaid.status, 502);
    assert.match((await unpaid.json() as { error: string }).error, /credits/i);

    let looseCalls = 0;
    globalThis.fetch = async () => {
      looseCalls += 1;
      const text = looseCalls === 1
        ? "{\"keywords\":[\"लग्न\"],\"needsBook\":false}"
        : "Lagna is in the chart. [PDF p. 999]";
      return Response.json({ choices: [{ message: { content: text } }] });
    };
    const loose = await message(json({ question: "What is my lagna?", lang: "en" }, cookie));
    assert.equal(loose.status, 200);
    const loosePayload = await loose.json() as { answer: string; sources: number[] };
    assert.match(loosePayload.answer, /Lagna is in the chart/);
    assert.doesNotMatch(loosePayload.answer, /PDF p/);
    assert.deepEqual(loosePayload.sources, []);

    globalThis.fetch = async () => Response.json({ status: "completed", output: [] });
    const failed = await message(json({ question: "What is my lagna?", lang: "en" }, cookie));
    assert.equal(failed.status, 502);
    assert.equal((await failed.json() as { error: string }).error, "The answer could not be generated. Please try again.");

    process.env.MANDAV_DEPLOYMENT = "dev";
    const devFail = await message(new Request("http://bajgain-jotish-dev.apps.grok.bot/api/chat/message", {
      method: "POST",
      headers: { "content-type": "application/json", cookie, host: "bajgain-jotish-dev.apps.grok.bot" },
      body: JSON.stringify({ question: "What is my lagna?", lang: "en" }),
    }));
    assert.match((await devFail.json() as { error: string }).error, /Grok returned no answer/);
    const prodFail = await message(new Request("http://mandavpanchang.com/api/chat/message", {
      method: "POST",
      headers: { "content-type": "application/json", cookie, host: "mandavpanchang.com" },
      body: JSON.stringify({ question: "What is my lagna?", lang: "en" }),
    }));
    assert.equal((await prodFail.json() as { error: string }).error, "The answer could not be generated. Please try again.");
    delete process.env.MANDAV_DEPLOYMENT;
  } finally {
    globalThis.fetch = originalFetch;
  }
});
