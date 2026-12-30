import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { moderationWebhookUrl, signModerationBody } from "../src/lib/moderation-webhook";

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
  const previous = process.env.MODERATION_WEBHOOK_URL;
  delete process.env.MODERATION_WEBHOOK_URL;
  assert.equal(moderationWebhookUrl(), "");
  process.env.MODERATION_WEBHOOK_URL = "https://example.test/moderation";
  assert.equal(moderationWebhookUrl(), "https://example.test/moderation");
  if (previous === undefined) delete process.env.MODERATION_WEBHOOK_URL;
  else process.env.MODERATION_WEBHOOK_URL = previous;
});
