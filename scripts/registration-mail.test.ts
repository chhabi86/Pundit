import assert from "node:assert/strict";
import test from "node:test";
import { profileUrl } from "../src/lib/registration-mail";

test("approval emails link to the matching public profile", () => {
  assert.equal(profileUrl({ id: "abc", kind: "temple", roles: "" }), "https://mandavpanchang.com/temples/abc");
  assert.equal(profileUrl({ id: "abc", kind: "practitioner", roles: "pandit" }), "https://mandavpanchang.com/pandits/abc");
  assert.equal(profileUrl({ id: "abc", kind: "practitioner", roles: "jyotish" }), "https://mandavpanchang.com/jyotish/abc");
});
