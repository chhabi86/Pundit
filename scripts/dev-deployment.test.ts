import assert from "node:assert/strict";
import test from "node:test";
import { DEV_MAIL_TO, devFixedChatCodeEnabled, formatDevMailSubject, isDevHost, isProdHost } from "../src/lib/deployment";

test("only the dev host is treated as the test site", () => {
  assert.equal(isDevHost("bajgain-jotish-dev.apps.grok.bot"), true);
  assert.equal(isDevHost("bajgain-jotish.apps.grok.bot"), false);
  assert.equal(isDevHost("mandavpanchang.com"), false);
  assert.equal(DEV_MAIL_TO, "chhabisharma02@gmail.com");
});

test("the fixed chat code stays off unless the dev flag is set and the host is not production", () => {
  const previous = process.env.MANDAV_DEPLOYMENT;
  delete process.env.MANDAV_DEPLOYMENT;
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish-dev.apps.grok.bot"]), false);
  process.env.MANDAV_DEPLOYMENT = "dev";
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish-dev.apps.grok.bot"]), true);
  assert.equal(devFixedChatCodeEnabled(["localhost"]), true);
  assert.equal(isProdHost("mandavpanchang.com"), true);
  assert.equal(devFixedChatCodeEnabled(["mandavpanchang.com"]), false);
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish.apps.grok.bot"]), false);
  assert.equal(devFixedChatCodeEnabled(["bajgain-jotish-dev.apps.grok.bot", "www.mandavpanchang.com"]), false);
  if (previous === undefined) delete process.env.MANDAV_DEPLOYMENT;
  else process.env.MANDAV_DEPLOYMENT = previous;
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
