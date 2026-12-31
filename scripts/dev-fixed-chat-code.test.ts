import assert from "node:assert/strict";
import test from "node:test";

test("dev chat sign-in accepts 123456 only with the dev flag, and keeps expiry and rate limits", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_WORKER_SECRET;
  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { POST: verify } = await import("../src/app/api/chat/auth/verify/route");
  const { listChatCodeOutbox } = await import("../src/lib/chat-auth");
  const { sql } = await import("../src/lib/db");

  const json = (email: string, host: string, ip: string) => new Request(`http://${host}/api/chat/auth/request`, {
    method: "POST",
    headers: { "content-type": "application/json", host, "x-forwarded-for": ip },
    body: JSON.stringify({ email }),
  });
  const verifyJson = (email: string, code: string, host = "localhost") => new Request(`http://${host}/api/chat/auth/verify`, {
    method: "POST",
    headers: { "content-type": "application/json", host },
    body: JSON.stringify({ email, code }),
  });

  const plainEmail = `plain-${Date.now()}@example.invalid`;
  const plain = await requestCode(json(plainEmail, "localhost", "203.0.113.10"));
  assert.equal(plain.status, 200);
  assert.equal((await plain.json() as { devFixedCode?: boolean }).devFixedCode, undefined);
  const plainDelivery = (await listChatCodeOutbox()).find((entry) => entry.email === plainEmail);
  assert.ok(plainDelivery);

  process.env.MANDAV_DEPLOYMENT = "dev";
  const prodEmail = `prod-host-${Date.now()}@example.invalid`;
  const prodHost = await requestCode(json(prodEmail, "mandavpanchang.com", "203.0.113.11"));
  assert.equal(prodHost.status, 200);
  assert.equal((await prodHost.json() as { devFixedCode?: boolean }).devFixedCode, undefined);
  const prodDelivery = (await listChatCodeOutbox()).find((entry) => entry.email === prodEmail);
  assert.ok(prodDelivery);
  if (prodDelivery.delivery_code !== "123456") {
    assert.equal((await verify(verifyJson(prodEmail, "123456", "mandavpanchang.com"))).status, 400);
  }

  const devEmail = `dev-fixed-${Date.now()}@example.invalid`;
  const dev = await requestCode(json(devEmail, "bajgain-jotish-dev.apps.grok.bot", "203.0.113.12"));
  assert.equal(dev.status, 200);
  assert.equal((await dev.json() as { devFixedCode?: boolean }).devFixedCode, true);
  const devDelivery = (await listChatCodeOutbox()).find((entry) => entry.email === devEmail);
  assert.equal(devDelivery?.delivery_code, "123456");
  assert.equal((await verify(verifyJson(devEmail, "१२३ ४५६", "bajgain-jotish-dev.apps.grok.bot"))).status, 200);

  delete process.env.MANDAV_DEPLOYMENT;
  process.env.DEV_MANDAV_WORKER_SECRET = "dev-worker";
  const proxyEmail = `dev-proxy-${Date.now()}@example.invalid`;
  const proxy = await requestCode(json(proxyEmail, "internal-provider-host", "203.0.113.15"));
  assert.equal(proxy.status, 200);
  assert.equal((await proxy.json() as { devFixedCode?: boolean }).devFixedCode, true);
  assert.equal((await listChatCodeOutbox()).find((entry) => entry.email === proxyEmail)?.delivery_code, "123456");
  const staleEmail = `dev-stale-${Date.now()}@example.invalid`;
  const { issueChatCode } = await import("../src/lib/chat-auth");
  await issueChatCode(staleEmail, false);
  const stale = (await listChatCodeOutbox()).find((entry) => entry.email === staleEmail);
  assert.ok(stale);
  if (stale.delivery_code !== "123456") {
    assert.equal((await verify(verifyJson(staleEmail, "123456", "internal-provider-host"))).status, 200);
  }
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  process.env.MANDAV_DEPLOYMENT = "dev";

  const expiredEmail = `dev-expired-${Date.now()}@example.invalid`;
  assert.equal((await requestCode(json(expiredEmail, "localhost", "203.0.113.13"))).status, 200);
  await sql("update chat_codes set expires_at = now() - interval '1 minute' where email = $1", [expiredEmail]);
  assert.equal((await verify(verifyJson(expiredEmail, "123456"))).status, 400);

  const limitedEmail = `dev-limit-${Date.now()}@example.invalid`;
  for (let i = 0; i < 3; i += 1) {
    assert.equal((await requestCode(json(limitedEmail, "localhost", "203.0.113.14"))).status, 200);
  }
  assert.equal((await requestCode(json(limitedEmail, "localhost", "203.0.113.14"))).status, 429);

  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_WORKER_SECRET;
});
