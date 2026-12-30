import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { DEFAULT_MODERATION_WEBHOOK_URL, signModerationBody } from "../src/lib/moderation-webhook";

test("the moderation ping signature matches the documented HMAC", () => {
  const secret = "webhook-test-secret";
  const body = JSON.stringify({
    event: "moderation.pending",
    type: "premium_request",
    id: "abc",
    created_at: "2026-12-30T14:00:00.000Z",
  });
  const header = signModerationBody(secret, body, 1798630000);
  const expected = createHmac("sha256", secret).update(`1798630000.${body}`).digest("hex");
  assert.equal(header, `t=1798630000,v1=${expected}`);
  assert.equal(body.includes("email"), false);
  assert.match(DEFAULT_MODERATION_WEBHOOK_URL, /^https:\/\/api2\.cursor\.sh\/automations\/webhook\//);
});
