import assert from "node:assert/strict";
import test from "node:test";
import { chatChart } from "../src/lib/chat-chart";
import { searchBook } from "../src/lib/chat-retrieval";

test("chat chart rejects invalid and ambiguous birth times", () => {
  assert.throws(() => chatChart("2000-02-30", "12:00", "us-ny"), /valid birth/);
  assert.throws(() => chatChart("2000-01-01", "25:00", "us-ny"), /valid birth/);
  assert.throws(() => chatChart("2024-03-10", "02:30", "us-ny"), /ambiguous or does not exist/);
  assert.throws(() => chatChart("2024-11-03", "01:30", "us-ny"), /ambiguous or does not exist/);
  assert.ok(chatChart("1994-04-14", "06:30", "np-bagmati").positions.length > 0);
});

test("book retrieval returns relevant PDF pages", () => {
  const found = searchBook("गोचरफलम् सूर्य");
  assert.ok(found.length > 0);
  assert.ok(found.some((page) => page.text.includes("सूर्य")));
  assert.ok(found.every((page) => page.page > 0 && page.page <= 430));
});

test("customer codes, isolated history, premium gating and deletion", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  process.env.OPENAI_API_KEY = "test-key-not-real";
  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { POST: verify } = await import("../src/app/api/chat/auth/verify/route");
  const { GET, POST, DELETE } = await import("../src/app/api/chat/route");
  const { POST: message } = await import("../src/app/api/chat/message/route");
  const { listChatCodeOutbox, markChatCodesDelivered } = await import("../src/lib/chat-auth");
  const { sessionFromToken } = await import("../src/lib/premium");
  const { sql } = await import("../src/lib/db");
  const email = "chat-test@example.invalid";
  const json = (body: object, cookie = "") => new Request("http://localhost/api/chat", {
    method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify(body),
  });
  assert.equal((await requestCode(json({ email }))).status, 200);
  const delivery = (await listChatCodeOutbox()).find((entry) => entry.email === email);
  assert.ok(delivery);
  assert.equal((await verify(json({ email, code: "not-a-code" }))).status, 400);
  const signedIn = await verify(json({ email, code: delivery.delivery_code }));
  assert.equal(signedIn.status, 200);
  const cookie = signedIn.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  assert.equal(await sessionFromToken(cookie.split("=")[1]), null);
  assert.equal((await verify(json({ email, code: delivery.delivery_code }))).status, 400);
  await markChatCodesDelivered([delivery.id]);
  assert.ok(!(await listChatCodeOutbox()).some((entry) => entry.id === delivery.id));

  await sql("update app_settings set premium_gating = true, premium_features = 'kundli_detail' where id = 1");
  assert.equal((await GET(new Request("http://localhost/api/chat", { headers: { cookie } }))).status, 403);
  await sql("update app_settings set premium_gating = false where id = 1");
  assert.equal((await POST(json({ date: "1994-04-14", time: "06:30", placeId: "np-bagmati" }, cookie))).status, 400);
  assert.equal((await POST(json({ date: "1994-04-14", time: "06:30", placeId: "np-bagmati", consent: true }, cookie))).status, 200);
  const page = searchBook("गोचरफलम् सूर्य")[0].page;
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = async (target, options) => {
    assert.equal(String(target), "https://api.openai.com/v1/responses");
    const body = String(options?.body);
    calls.push(body);
    const text = calls.length % 2 === 1
      ? JSON.stringify({ keywords: "गोचरफलम् सूर्य", needsBook: true })
      : calls.length === 2 ? `A traditional interpretation. [PDF p. ${page}]`
        : calls.length === 4 ? "An unsupported reading."
          : "A fabricated reference. [PDF p. 999]";
    return Response.json({ status: "completed", output: [{ content: [{ type: "output_text", text }] }] });
  };
  try {
    const reply = await message(json({ question: "गोचरफलम् सूर्य", lang: "en" }, cookie));
    assert.equal(reply.status, 200);
    assert.equal(calls.length, 2);
    assert.ok(!calls.join("").includes(email));
    await sql(`update chat_messages set
      id = case when role = 'user' then 'z-user' else 'a-assistant' end,
      created_at = '2020-01-01T00:00:00Z'`);
    const stored = await GET(new Request("http://localhost/api/chat", { headers: { cookie } }));
    const result = await stored.json() as { messages: { role: string; sources: number[] }[] };
    assert.deepEqual(result.messages.map((item) => item.role), ["user", "assistant"]);
    assert.deepEqual(result.messages[1].sources, [page]);
    const unsupported = await message(json({ question: "गोचरफलम् सूर्य", lang: "en" }, cookie));
    assert.equal(unsupported.status, 200);
    const unsupportedBody = await unsupported.json() as { answer: string };
    assert.match(unsupportedBody.answer, /couldn't find a supported book reference/);
    assert.equal((await message(json({ question: "गोचरफलम् सूर्य", lang: "en" }, cookie))).status, 502);
    for (const [status, expected] of [
      [401, /authentication failed/],
      [404, /model is unavailable/],
      [429, /rate limit or quota/],
    ] as const) {
      globalThis.fetch = async () => new Response(null, { status });
      const failed = await message(json({ question: "test", lang: "en" }, cookie));
      assert.equal(failed.status, 502);
      assert.match(((await failed.json()) as { error: string }).error, expected);
    }
    globalThis.fetch = async () => { throw Object.assign(new Error("timeout"), { name: "TimeoutError" }); };
    const timedOut = await message(json({ question: "test", lang: "en" }, cookie));
    assert.equal(timedOut.status, 504);
    assert.match(((await timedOut.json()) as { error: string }).error, /timed out/);
  } finally {
    globalThis.fetch = originalFetch;
  }
  const otherEmail = "other-chat-test@example.invalid";
  assert.equal((await requestCode(json({ email: otherEmail }))).status, 200);
  const otherCode = (await listChatCodeOutbox()).find((entry) => entry.email === otherEmail);
  assert.ok(otherCode);
  const otherLogin = await verify(json({ email: otherEmail, code: otherCode.delivery_code }));
  const otherCookie = otherLogin.headers.get("set-cookie")?.split(";")[0];
  assert.ok(otherCookie);
  const otherHistory = await GET(new Request("http://localhost/api/chat", { headers: { cookie: otherCookie } }));
  assert.deepEqual(((await otherHistory.json()) as { messages: unknown[] }).messages, []);
  assert.equal((await DELETE(new Request("http://localhost/api/chat", { method: "DELETE", headers: { cookie } }))).status, 200);
  assert.equal((await GET(new Request("http://localhost/api/chat", { headers: { cookie } }))).status, 401);
  assert.equal((await GET(new Request("http://localhost/api/chat", { headers: { cookie: otherCookie } }))).status, 200);
  assert.equal((await DELETE(new Request("http://localhost/api/chat", { method: "DELETE", headers: { cookie: otherCookie } }))).status, 200);
  const remaining = await sql<{ count: string }>("select count(*)::text as count from chat_messages");
  assert.equal(remaining[0].count, "0");
});
