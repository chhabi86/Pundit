import assert from "node:assert/strict";
import test from "node:test";

test("dev sends chat codes through Cloudflare and production leaves the outbox for the Worker", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.DEV_CLOUDFLARE_API_TOKEN;
  delete process.env.DEV_CLOUDFLARE_ACCOUNT_ID;

  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { listChatCodeOutbox } = await import("../src/lib/chat-auth");
  const { flushDevOutbox } = await import("../src/lib/dev-mail");
  const { DEV_MAIL_TO } = await import("../src/lib/deployment");

  const calls: { url: string; body: { to?: string; from?: string; subject?: string; text?: string } }[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body ?? "{}")) as { to?: string; from?: string; subject?: string; text?: string };
    calls.push({ url, body });
    return new Response(JSON.stringify({
      success: true,
      result: { message_id: "<dev-test@cloudflare>", delivered: [body.to], queued: [], permanent_bounces: [] },
    }), { status: 200, headers: { "content-type": "application/json" } });
  }) as typeof fetch;

  try {
    const productionEmail = `prod-mail-${Date.now()}@example.invalid`;
    const production = await requestCode(new Request("http://localhost/api/chat/auth/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: productionEmail }),
    }));
    assert.equal(production.status, 200);
    assert.equal(calls.length, 0);
    assert.ok((await listChatCodeOutbox()).some((entry) => entry.email === productionEmail));
    assert.deepEqual(await flushDevOutbox(), { sent: 0, configured: false, messageIds: [] });

    process.env.MANDAV_DEPLOYMENT = "dev";
    process.env.DEV_CLOUDFLARE_API_TOKEN = "dev-token-not-real";
    process.env.DEV_CLOUDFLARE_ACCOUNT_ID = "dev-account";
    const devEmail = `dev-mail-${Date.now()}@example.invalid`;
    const dev = await requestCode(new Request("http://localhost/api/chat/auth/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: devEmail }),
    }));
    assert.equal(dev.status, 200);
    const sent = calls.find((call) => call.body.subject?.includes(devEmail));
    assert.ok(sent);
    assert.equal(sent.url, "https://api.cloudflare.com/client/v4/accounts/dev-account/email/sending/send");
    assert.equal(sent.body.to, DEV_MAIL_TO);
    assert.equal(sent.body.from, "ask@mandavpanchang.com");
    assert.match(sent.body.subject ?? "", new RegExp(`^\\[DEV → ${devEmail}\\] Your Mandav Panchang chat sign-in code$`));
    assert.match(sent.body.text ?? "", /Your chat sign-in code is \d{6}\./);
    assert.equal((await listChatCodeOutbox()).some((entry) => entry.email === devEmail), false);
    assert.ok(calls.some((call) => call.body.to === DEV_MAIL_TO && call.body.subject?.includes(productionEmail)));
    assert.equal((await listChatCodeOutbox()).some((entry) => entry.email === productionEmail), false);

    globalThis.fetch = (async () => new Response(JSON.stringify({ success: false, errors: [{ code: 10102 }] }), { status: 403 })) as typeof fetch;
    const failedEmail = `dev-fail-${Date.now()}@example.invalid`;
    assert.equal((await requestCode(new Request("http://localhost/api/chat/auth/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: failedEmail }),
    }))).status, 200);
    assert.ok((await listChatCodeOutbox()).some((entry) => entry.email === failedEmail));
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.MANDAV_DEPLOYMENT;
    delete process.env.DEV_CLOUDFLARE_API_TOKEN;
    delete process.env.DEV_CLOUDFLARE_ACCOUNT_ID;
  }
});
