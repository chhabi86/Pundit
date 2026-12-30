import assert from "node:assert/strict";
import test from "node:test";
import { DEV_MAIL_TO, isDevHost } from "../src/lib/deployment";

test("only the dev host is treated as the test site", () => {
  assert.equal(isDevHost("bajgain-jotish-dev.apps.grok.bot"), true);
  assert.equal(isDevHost("bajgain-jotish.apps.grok.bot"), false);
  assert.equal(isDevHost("mandavpanchang.com"), false);
  assert.equal(DEV_MAIL_TO, "chhabisharma02@gmail.com");
});
