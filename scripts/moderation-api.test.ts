import assert from "node:assert/strict";
import test from "node:test";
import { GET as getPending } from "../src/app/api/moderation/pending/route";
import { POST as decide } from "../src/app/api/moderation/decide/route";

const secret = "moderation-test-secret";

test("moderation pending requires the worker bearer token", async () => {
  process.env.MANDAV_WORKER_SECRET = secret;
  const denied = await getPending(new Request("http://localhost/api/moderation/pending"));
  assert.equal(denied.status, 401);

  const wrong = await getPending(
    new Request("http://localhost/api/moderation/pending", {
      headers: { authorization: "Bearer wrong-secret" },
    }),
  );
  assert.equal(wrong.status, 401);

  const allowed = await getPending(
    new Request("http://localhost/api/moderation/pending", {
      headers: { authorization: `Bearer ${secret}` },
    }),
  );
  assert.equal(allowed.status, 200);
  const body = (await allowed.json()) as { ok?: boolean; registrations?: unknown[]; premium_requests?: unknown[] };
  assert.equal(body.ok, true);
  assert.equal(Array.isArray(body.registrations), true);
  assert.equal(Array.isArray(body.premium_requests), true);
});

test("moderation decide returns 401 without the bearer token", async () => {
  process.env.MANDAV_WORKER_SECRET = secret;
  const denied = await decide(
    new Request("http://localhost/api/moderation/decide", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "registration", id: "missing", decision: "hold" }),
    }),
  );
  assert.equal(denied.status, 401);

  const allowed = await decide(
    new Request("http://localhost/api/moderation/decide", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: JSON.stringify({ type: "premium_request", id: "missing", decision: "hold" }),
    }),
  );
  assert.equal(allowed.status, 404);
});
