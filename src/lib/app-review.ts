import { timingSafeEqual } from "node:crypto";

export const APP_REVIEW_EMAIL = "appreview@mandavpanchang.com";

export function appReviewCode() {
  const code = process.env.APP_REVIEW_CODE?.trim() ?? "";
  return /^\d{6}$/.test(code) ? code : "";
}

export function isAppReviewEmail(email: string) {
  return email.trim().toLowerCase() === APP_REVIEW_EMAIL;
}

export function appReviewCodeMatches(email: string, code: string) {
  const expected = appReviewCode();
  if (!expected || !isAppReviewEmail(email) || !/^\d{6}$/.test(code)) return false;
  const left = Buffer.from(code);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
