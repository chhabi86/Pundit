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
      ? `लग्न १ मा छ। [PDF p. ${page}]`
      : "तपाईंको लग्न सिंह हो।";
    return Response.json({
      status: "completed",
      output: [
        { type: "reasoning", summary: [{ type: "summary_text", text: "thinking" }] },
        { type: "message", role: "assistant", content: [{ type: "output_text", text }] },
      ],
    });
  };
  try {
    const { GET: poll } = await import("../src/app/api/chat/message/[jobId]/route");
    const { runChatJob } = await import("../src/lib/chat-job");
    async function answer(question: string) {
      const reply = await message(json({ question, lang: "ne" }, cookie));
      assert.equal(reply.status, 200);
      const started = await reply.json() as { jobId: string; status: string };
      assert.equal(started.status, "pending");
      assert.ok(started.jobId);
      await runChatJob(started.jobId);
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const done = await poll(new Request(`http://localhost/api/chat/message/${started.jobId}`, { headers: { cookie } }), { params: Promise.resolve({ jobId: started.jobId }) });
        assert.equal(done.status, 200);
        const payload = await done.json() as { status: string; answer?: string };
        if (payload.status === "done" && payload.answer) return { answer: payload.answer };
        if (payload.status === "failed") throw new Error("chat job failed");
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      throw new Error("chat job did not finish");
    }
    const payload = await answer("मेरो लग्न के हो?");
    assert.match(payload.answer, /लग्न/);
    assert.doesNotMatch(payload.answer, /[0-9]/);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /api\.grok\.com\/v1\/responses/);
    assert.equal(calls[0].auth, "Bearer test-key-not-real");
    assert.doesNotMatch(calls[0].body, /test-key-not-real/);
    assert.match(calls[0].body, /kundali/);
    assert.match(calls[0].body, /max_output_tokens/);
    const tooLong = await message(json({ question: "क".repeat(1001), lang: "ne" }, cookie));
    assert.equal(tooLong.status, 400);

    await answer("What is my lagna?");
    assert.match(calls.at(-1)?.body ?? "", /Always answer in Nepali/);
    assert.match(calls.at(-1)?.body ?? "", /Nepali Devanagari digits/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
