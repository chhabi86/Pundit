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
