import assert from "node:assert/strict";
import test from "node:test";

test("dev chat sign-in shows the random code only on the requesting dev response", async () => {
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
  assert.equal((await plain.json() as { devCode?: string }).devCode, undefined);
  const plainDelivery = (await listChatCodeOutbox()).find((entry) => entry.email === plainEmail);
  assert.ok(plainDelivery);
  assert.match(plainDelivery.delivery_code, /^\d{6}$/);

  process.env.MANDAV_DEPLOYMENT = "dev";
  const prodEmail = `prod-host-${Date.now()}@example.invalid`;
  const prodHost = await requestCode(json(prodEmail, "mandavpanchang.com", "203.0.113.11"));
  assert.equal(prodHost.status, 200);
  assert.equal((await prodHost.json() as { devCode?: string }).devCode, undefined);

  const devEmail = `dev-reveal-${Date.now()}@example.invalid`;
  const local = await requestCode(json(`local-${Date.now()}@example.invalid`, "localhost", "203.0.113.15"));
  assert.equal(local.status, 200);
  assert.equal((await local.json() as { devCode?: string }).devCode, undefined);

  const dev = await requestCode(json(devEmail, "bajgain-jotish-dev.apps.grok.bot", "203.0.113.12"));
  assert.equal(dev.status, 200);
  const revealed = (await dev.json() as { devCode?: string }).devCode;
  assert.match(revealed ?? "", /^\d{6}$/);
  assert.equal((await listChatCodeOutbox()).find((entry) => entry.email === devEmail)?.delivery_code, revealed);
  assert.equal((await verify(verifyJson(devEmail, "000000"))).status, 400);
  const spaced = `${revealed?.slice(0, 3)} ${revealed?.slice(3)}`;
  assert.equal((await verify(verifyJson(devEmail, spaced))).status, 200);

  const expiredEmail = `dev-expired-${Date.now()}@example.invalid`;
  const expired = await requestCode(json(expiredEmail, "bajgain-jotish-dev.apps.grok.bot", "203.0.113.13"));
  const expiredCode = (await expired.json() as { devCode?: string }).devCode;
  assert.ok(expiredCode);
  await sql("update chat_codes set expires_at = now() - interval '1 minute' where email = $1", [expiredEmail]);
  assert.equal((await verify(verifyJson(expiredEmail, expiredCode))).status, 400);

  const limitedEmail = `dev-limit-${Date.now()}@example.invalid`;
  for (let i = 0; i < 3; i += 1) {
    assert.equal((await requestCode(json(limitedEmail, "bajgain-jotish-dev.apps.grok.bot", "203.0.113.14"))).status, 200);
  }
  assert.equal((await requestCode(json(limitedEmail, "bajgain-jotish-dev.apps.grok.bot", "203.0.113.14"))).status, 429);

  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_WORKER_SECRET;
});
