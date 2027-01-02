import assert from "node:assert/strict";
import test from "node:test";
import { isNativeAppUserAgent } from "../src/lib/native-app";

test("the Mandav app user agent is detected, and ordinary browsers are not", () => {
  assert.equal(isNativeAppUserAgent("Mozilla/5.0 MandavPanchangApp/1.0.0"), true);
  assert.equal(isNativeAppUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15"), false);
  assert.equal(isNativeAppUserAgent(""), false);
  assert.equal(isNativeAppUserAgent(null), false);
});
