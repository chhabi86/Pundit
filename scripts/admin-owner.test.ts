import assert from "node:assert/strict";
import test from "node:test";
import { signedInOwner } from "../src/lib/admin-auth";

const person = {
  verified: true as const,
  simulated: false,
  token: "",
  sub: "user:11",
  email: "owner@example.com",
  emailVerified: true,
  name: "Owner",
  idp: { provider: "cursor" as const, sub: "owner" },
  stage: "production" as const,
  expiresAt: new Date(),
  claims: {},
  kind: "person" as const,
  userId: 11,
  appVisibility: "private" as const,
};

test("a private signed-in viewer opens admin only when they are the stored owner", () => {
  assert.equal(signedInOwner(person, 11), true);
  assert.equal(signedInOwner(person, 12), false);
  assert.equal(signedInOwner(person, null), false);
});

test("a team admin still opens admin, and a team member does not", () => {
  const admin = { ...person, appVisibility: "team" as const, teamId: 1, teamRole: "admin" as const };
  const member = { ...person, appVisibility: "team" as const, teamId: 1, teamRole: "member" as const };
  assert.equal(signedInOwner(admin, null), true);
  assert.equal(signedInOwner(member, 11), false);
});
