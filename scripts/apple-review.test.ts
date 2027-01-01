import assert from "node:assert/strict";
import test from "node:test";
import { APP_REVIEW_EMAIL, appReviewCode, appReviewCodeMatches, isAppReviewEmail } from "../src/lib/app-review";
import { isNativeAppUserAgent } from "../src/lib/native-app";
import { MODERATION_TYPES } from "../src/lib/moderation";

test("the native app user agent unlocks the in-app check", () => {
  assert.equal(isNativeAppUserAgent("Mozilla/5.0 MandavPanchangApp/1.0.0"), true);
  assert.equal(isNativeAppUserAgent("Mozilla/5.0"), false);
});

test("the review login stays off until APP_REVIEW_CODE is a six-digit secret", () => {
  const previous = process.env.APP_REVIEW_CODE;
  delete process.env.APP_REVIEW_CODE;
  assert.equal(appReviewCode(), "");
  assert.equal(appReviewCodeMatches(APP_REVIEW_EMAIL, "123456"), false);
  process.env.APP_REVIEW_CODE = "482917";
  assert.equal(isAppReviewEmail("AppReview@MandavPanchang.com"), true);
  assert.equal(appReviewCodeMatches(APP_REVIEW_EMAIL, "482917"), true);
  assert.equal(appReviewCodeMatches(APP_REVIEW_EMAIL, "000000"), false);
  assert.equal(appReviewCodeMatches("other@example.com", "482917"), false);
  if (previous === undefined) delete process.env.APP_REVIEW_CODE;
  else process.env.APP_REVIEW_CODE = previous;
});

test("content reports are a moderation type", () => {
  assert.equal(MODERATION_TYPES.includes("content_report"), true);
});

test("the review email can request a code without rate limits or email", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  const previous = process.env.APP_REVIEW_CODE;
  process.env.APP_REVIEW_CODE = "482917";
  const { POST: requestCode } = await import("../src/app/api/chat/auth/request/route");
  const { listChatCodeOutbox } = await import("../src/lib/chat-auth");
  const ip = "203.0.113.80";
  const requestReview = () => requestCode(new Request("http://localhost/api/chat/auth/request", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ email: APP_REVIEW_EMAIL, lang: "en" }),
  }));
  for (let i = 0; i < 6; i += 1) {
    const response = await requestReview();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  }
  const queued = (await listChatCodeOutbox()).some((entry) => entry.email === APP_REVIEW_EMAIL);
  assert.equal(queued, false);

  const other = `rate-${Date.now()}@example.invalid`;
  let limited = false;
  for (let i = 0; i < 4; i += 1) {
    const response = await requestCode(new Request("http://localhost/api/chat/auth/request", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.81" },
      body: JSON.stringify({ email: other, lang: "en" }),
    }));
    if (response.status === 429) limited = true;
  }
  assert.equal(limited, true);
  if (previous === undefined) delete process.env.APP_REVIEW_CODE;
  else process.env.APP_REVIEW_CODE = previous;
});

test("the review login refuses a correct code only after 10 wrong attempts in 15 minutes", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  const previous = process.env.APP_REVIEW_CODE;
  process.env.APP_REVIEW_CODE = "482917";
  const { POST: verify } = await import("../src/app/api/chat/auth/verify/route");
  const { sql } = await import("../src/lib/db");
  const { hashIp } = await import("../src/lib/spam");
  const verifyReview = (code: string, ip: string) => verify(new Request("http://localhost/api/chat/auth/verify", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ email: APP_REVIEW_EMAIL, code, lang: "en" }),
  }));

  const earlyIp = "203.0.113.90";
  for (let i = 0; i < 3; i += 1) {
    const wrong = await verifyReview("000000", earlyIp);
    assert.equal(wrong.status, 400);
  }
  const earlySignIn = await verifyReview("482917", earlyIp);
  assert.equal(earlySignIn.status, 200);
  await sql(
    `update submission_log set created_at = now() - interval '16 minutes'
     where kind in ('chat-review-verify', 'chat-review-verify-email')`,
  );

  const lockIp = "203.0.113.91";
  for (let i = 0; i < 10; i += 1) {
    const wrong = await verifyReview("111111", lockIp);
    assert.equal(wrong.status, 400);
  }
  const blocked = await verifyReview("482917", lockIp);
  assert.equal(blocked.status, 429);
  assert.deepEqual(await blocked.json(), { error: "Too many attempts, try again in a few minutes" });

  const otherIp = await verifyReview("482917", "203.0.113.92");
  assert.equal(otherIp.status, 429);
  assert.deepEqual(await otherIp.json(), { error: "Too many attempts, try again in a few minutes" });

  await sql(
    `update submission_log set created_at = now() - interval '16 minutes'
     where kind in ('chat-review-verify', 'chat-review-verify-email')
       and ip_hash in ($1, $2, $3)`,
    [hashIp(lockIp), hashIp(earlyIp), hashIp(APP_REVIEW_EMAIL)],
  );
  const unlocked = await verifyReview("482917", lockIp);
  assert.equal(unlocked.status, 200);

  const ipOnly = "203.0.113.93";
  for (let i = 0; i < 10; i += 1) {
    await sql("insert into submission_log (ip_hash, kind) values ($1, 'chat-review-verify')", [hashIp(ipOnly)]);
  }
  const ipBlocked = await verifyReview("482917", ipOnly);
  assert.equal(ipBlocked.status, 429);
  const ipOpen = await verifyReview("482917", "203.0.113.94");
  assert.equal(ipOpen.status, 200);

  if (previous === undefined) delete process.env.APP_REVIEW_CODE;
  else process.env.APP_REVIEW_CODE = previous;
});
