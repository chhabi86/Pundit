import assert from "node:assert/strict";
import test from "node:test";
import { DEV_MAIL_TO, devChatCodeRevealEnabled, formatDevMailSubject, isDevHost, isProdHost } from "../src/lib/deployment";

test("only the dev host is treated as the test site", () => {
  assert.equal(isDevHost("bajgain-jotish-dev.apps.grok.bot"), true);
  assert.equal(isDevHost("bajgain-jotish.apps.grok.bot"), false);
  assert.equal(isDevHost("mandavpanchang.com"), false);
  assert.equal(DEV_MAIL_TO, "chhabisharma02@gmail.com");
});

test("dev reveals a chat code only with an explicit dev signal and no production host", () => {
  const previousFlag = process.env.MANDAV_DEPLOYMENT;
  const previousDevSecret = process.env.DEV_MANDAV_WORKER_SECRET;
  const previousProdSecret = process.env.MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_WORKER_SECRET;
  assert.equal(devChatCodeRevealEnabled([]), false);
  assert.equal(devChatCodeRevealEnabled(["localhost"]), false);
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish-dev.apps.grok.bot"]), false);
  process.env.MANDAV_DEPLOYMENT = "DEV";
  assert.equal(devChatCodeRevealEnabled(["localhost"]), false);
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish-dev.apps.grok.bot"]), true);
  assert.equal(devChatCodeRevealEnabled(["mandavpanchang.com"]), false);
  delete process.env.MANDAV_DEPLOYMENT;
  process.env.DEV_MANDAV_WORKER_SECRET = "dev-worker";
  assert.equal(devChatCodeRevealEnabled(["internal-provider-host"]), false);
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish-dev.apps.grok.bot"]), true);
  process.env.MANDAV_WORKER_SECRET = "prod-worker";
  assert.equal(devChatCodeRevealEnabled(["internal-provider-host"]), false);
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish-dev.apps.grok.bot"]), false);
  assert.equal(isProdHost("mandavpanchang.com"), true);
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish.apps.grok.bot"]), false);
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish-dev.apps.grok.bot", "www.mandavpanchang.com"]), false);
  process.env.MANDAV_DEPLOYMENT = "production";
  process.env.DEV_MANDAV_WORKER_SECRET = "dev-worker";
  delete process.env.MANDAV_WORKER_SECRET;
  assert.equal(devChatCodeRevealEnabled(["bajgain-jotish-dev.apps.grok.bot"]), false);
  assert.equal(devChatCodeRevealEnabled(["localhost"]), false);
  process.env.MANDAV_DEPLOYMENT = "dev";
  assert.equal(isProdHost("www.mandavpanchang.com"), true);
  assert.equal(isProdHost("bajgain-jotish.apps.grok.bot"), true);
  if (previousFlag === undefined) delete process.env.MANDAV_DEPLOYMENT;
  else process.env.MANDAV_DEPLOYMENT = previousFlag;
  if (previousDevSecret === undefined) delete process.env.DEV_MANDAV_WORKER_SECRET;
  else process.env.DEV_MANDAV_WORKER_SECRET = previousDevSecret;
  if (previousProdSecret === undefined) delete process.env.MANDAV_WORKER_SECRET;
  else process.env.MANDAV_WORKER_SECRET = previousProdSecret;
});

test("dev mail subjects name the original recipient", () => {
  assert.equal(
    formatDevMailSubject("andaniys@gmail.com", "Your Mandav Panchang access code", true),
    "[DEV → andaniys@gmail.com] Your Mandav Panchang access code",
  );
  assert.equal(
    formatDevMailSubject("andaniys@gmail.com", "Your Mandav Panchang access code", false),
    "Your Mandav Panchang access code",
  );
  assert.equal(formatDevMailSubject("9800000000", "Phone code", true), "Phone code");
});
