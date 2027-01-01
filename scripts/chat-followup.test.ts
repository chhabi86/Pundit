import assert from "node:assert/strict";
import test from "node:test";
import { chartSearchTerms, replyLanguage, resolveQuestion } from "../src/lib/chat-context";
import { searchBook, searchBookPhrases } from "../src/lib/chat-retrieval";
import { chatChart } from "../src/lib/chat-chart";

const history = [
  { role: "user" as const, content: "what is my lagna?" },
  { role: "assistant" as const, content: "तपाईंको लग्न सिंह हो।" },
  { role: "user" as const, content: "what dasa do I have currently?" },
  { role: "assistant" as const, content: "तपाईंको हालको महादशा गुरु र अन्तर्दशा बुध हो।" },
];

const chart = {
  lagna: { ne: "सिंह", en: "Leo" },
  moonNakshatra: { ne: "मघा", en: "Magha" },
  china: { moonRashi: "सिंह", birthNakshatra: "मघा" },
  positions: [
    { name: "Jupiter", signNe: "सिंह", house: 1 },
    { name: "Mercury", signNe: "कन्या", house: 2 },
  ],
  dasha: { mahadasha: { lord: "guru" }, antardasha: { lord: "budha" } },
};

test("an English follow-up keeps the page language and resolves against the current dasha", () => {
  assert.equal(replyLanguage("What it does?", "ne"), "ne");
  assert.equal(replyLanguage("मेरो लग्न के हो?", "en"), "en");
  assert.equal(replyLanguage("मेरो लग्न के हो?", "hi"), "hi");
  const resolved = resolveQuestion("What it does?", history, chart);
  assert.match(resolved, /Jupiter mahadasha/);
  assert.match(resolved, /Mercury antardasha/);
  const query = `${resolved} ${chartSearchTerms(chart)}`;
  assert.match(query, /बृहस्पति/);
  assert.match(query, /बुध/);
  assert.match(query, /दशाफल/);
  const pages = searchBookPhrases(["दशाफल", "बृहस्पति", "बुध", "बुघ", "महादशा"], 6);
  assert.ok(pages.some((page) => page.page === 363 && page.text.includes("बृहस्पति")));
  assert.ok(pages.some((page) => page.page === 364 && (page.text.includes("बुध") || page.text.includes("बुघ"))));
  assert.ok(searchBook(query, 8, ["दशाफल"]).length > 0);
});

test("the follow-up chat turn sends history, dasha lords, and the page language", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  process.env.GROK_API_KEY = "test-key-not-real";
  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { POST: verify } = await import("../src/app/api/chat/auth/verify/route");
  const { POST } = await import("../src/app/api/chat/route");
  const { POST: message } = await import("../src/app/api/chat/message/route");
  const { GET: poll } = await import("../src/app/api/chat/message/[jobId]/route");
  const { runChatJob } = await import("../src/lib/chat-job");
  const { listChatCodeOutbox } = await import("../src/lib/chat-auth");
  const email = `followup-${Date.now()}@example.invalid`;
  const json = (body: object, cookie = "") => new Request("http://localhost/api/chat/message", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify(body),
  });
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
  assert.equal((await POST(new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ date: "1994-04-14", time: "06:30", placeId: "np-bagmati", consent: true }),
  }))).status, 200);

  const live = chatChart("1994-04-14", "06:30", "np-bagmati");
  const originalFetch = globalThis.fetch;
  const bodies: string[] = [];
  globalThis.fetch = async (_target, options) => {
    bodies.push(String(options?.body));
    return Response.json({
      output: [{ type: "message", content: [{ type: "output_text", text: "Per Jyotih Sara, the current Jupiter mahadasha is active." }] }],
    });
  };
  try {
    async function answer(question: string) {
      const reply = await message(json({ question, lang: "ne" }, cookie));
      assert.equal(reply.status, 200);
      const started = await reply.json() as { jobId: string };
      await runChatJob(started.jobId);
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const done = await poll(new Request(`http://localhost/api/chat/message/${started.jobId}`, { headers: { cookie } }), { params: Promise.resolve({ jobId: started.jobId }) });
        assert.equal(done.status, 200);
        const payload = await done.json() as { answer: string; status: string };
        if (payload.status === "done") return payload;
        if (payload.status === "failed") throw new Error("chat job failed");
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      throw new Error("chat job did not finish");
    }
    for (const question of ["what is my lagna?", "what dasa do I have currently?"]) {
      const payload = await answer(question);
      assert.equal(payload.status, "done");
      assert.match(bodies.at(-1) ?? "", /Always answer in Nepali/);
    }
    const payload = await answer("What it does?");
    assert.match(payload.answer, /Jyotih Sara/);
    assert.match(payload.answer, /mahadasha/);
    assert.doesNotMatch(payload.answer, /भरपर्दो आधार भेटिएन/);
    assert.match(bodies.at(-1) ?? "", /Always answer in Nepali/);
    assert.match(bodies.at(-1) ?? "", /overrides the question language/);
    assert.match(bodies.at(-1) ?? "", /What it does/);
    assert.match(bodies.at(-1) ?? "", new RegExp(live.dasha.mahadasha.lord));
    assert.match(bodies.at(-1) ?? "", /तपाईंको कुण्डली अनुसार/);
    assert.match(bodies.at(-1) ?? "", /favorable, mixed, or unfavorable/);
    assert.match(bodies.at(-1) ?? "", /Do not say the result is uncertain/);
    assert.match(bodies.at(-1) ?? "", /Do not add a closing line/);
    assert.match(bodies.at(-1) ?? "", /Otherwise answer directly/);
    assert.match(bodies.at(-1) ?? "", /self-harm/);
    assert.match(bodies.at(-1) ?? "", /"max_output_tokens":1200/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
