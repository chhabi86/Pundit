import assert from "node:assert/strict";
import test from "node:test";
import { DEV_MAIL_TO, devFixedChatCodeEnabled, formatDevMailSubject, isDevHost, isProdHost } from "../src/lib/deployment";

test("only the dev host is treated as the test site", () => {
  assert.equal(isDevHost("bajgain-jotish-dev.apps.grok.bot"), true);
  assert.equal(isDevHost("bajgain-jotish.apps.grok.bot"), false);
  assert.equal(isDevHost("mandavpanchang.com"), false);
  assert.equal(DEV_MAIL_TO, "chhabisharma02@gmail.com");
});

test("the fixed chat code stays off on production hosts and turns on for the dev app", () => {
  const previousFlag = process.env.MANDAV_DEPLOYMENT;
  const previousDevSecret = process.env.DEV_MANDAV_WORKER_SECRET;
  const previousProdSecret = process.env.MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_DEPLOYMENT;
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  delete process.env.MANDAV_WORKER_SECRET;
  assert.equal(devFixedChatCodeEnabled(["localhost"]), false);
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish-dev.apps.grok.bot"]), true);
  process.env.MANDAV_DEPLOYMENT = "DEV";
  assert.equal(devFixedChatCodeEnabled(["localhost"]), true);
  delete process.env.MANDAV_DEPLOYMENT;
  process.env.DEV_MANDAV_WORKER_SECRET = "dev-worker";
  assert.equal(devFixedChatCodeEnabled(["internal-provider-host"]), true);
  process.env.MANDAV_WORKER_SECRET = "prod-worker";
  assert.equal(devFixedChatCodeEnabled(["internal-provider-host"]), false);
  delete process.env.MANDAV_WORKER_SECRET;
  delete process.env.DEV_MANDAV_WORKER_SECRET;
  process.env.MANDAV_DEPLOYMENT = "dev";
  assert.equal(isProdHost("mandavpanchang.com"), true);
  assert.equal(devFixedChatCodeEnabled(["mandavpanchang.com"]), false);
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish.apps.grok.bot"]), false);
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish-dev.apps.grok.bot", "www.mandavpanchang.com"]), false);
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
