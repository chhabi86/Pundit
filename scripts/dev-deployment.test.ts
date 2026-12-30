import assert from "node:assert/strict";
import test from "node:test";
import { DEV_MAIL_TO, formatDevMailSubject, isDevHost } from "../src/lib/deployment";

test("only the dev host is treated as the test site", () => {
  assert.equal(isDevHost("bajgain-jotish-dev.apps.grok.bot"), true);
  assert.equal(isDevHost("bajgain-jotish.apps.grok.bot"), false);
  assert.equal(isDevHost("mandavpanchang.com"), false);
  assert.equal(DEV_MAIL_TO, "chhabisharma02@gmail.com");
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
