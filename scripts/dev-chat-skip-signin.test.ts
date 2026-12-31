import assert from "node:assert/strict";
import test from "node:test";
import { devChatSkipSignInEnabled } from "../src/lib/deployment";

test("dev chat skips the email code only on the dev deployment, never on production", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  const previousFlag = process.env.MANDAV_DEPLOYMENT;
  const previousProdSecret = process.env.MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.MANDAV_WORKER_SECRET;
  assert.equal(devChatSkipSignInEnabled(["localhost"]), false);
  process.env.MANDAV_DEPLOYMENT = "dev";
  assert.equal(devChatSkipSignInEnabled(["internal-provider-host"]), true);
  assert.equal(devChatSkipSignInEnabled(["mandavpanchang.com"]), false);
  assert.equal(devChatSkipSignInEnabled(["bajgain-jotish.apps.grok.bot"]), false);
  process.env.MANDAV_WORKER_SECRET = "prod-worker";
  assert.equal(devChatSkipSignInEnabled(["internal-provider-host"]), false);
  delete process.env.MANDAV_WORKER_SECRET;
  process.env.MANDAV_DEPLOYMENT = "production";
  assert.equal(devChatSkipSignInEnabled(["bajgain-jotish-dev.apps.grok.bot"]), false);

  const { GET } = await import("../src/app/api/chat/route");
  process.env.MANDAV_DEPLOYMENT = "dev";
  const dev = await GET(new Request("http://internal-provider-host/api/chat", { headers: { host: "internal-provider-host" } }));
  assert.equal(dev.status, 200);
  assert.match(dev.headers.get("set-cookie") ?? "", /mandav_chat=/);
  const body = await dev.json() as { email: string; birth: null };
  assert.equal(body.birth, null);
  assert.match(body.email, /@/);

  const prod = await GET(new Request("http://mandavpanchang.com/api/chat", { headers: { host: "mandavpanchang.com" } }));
  assert.equal(prod.status, 401);

  if (previousFlag === undefined) delete process.env.MANDAV_DEPLOYMENT;
  else process.env.MANDAV_DEPLOYMENT = previousFlag;
  if (previousProdSecret === undefined) delete process.env.MANDAV_WORKER_SECRET;
  else process.env.MANDAV_WORKER_SECRET = previousProdSecret;
});
