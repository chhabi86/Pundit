import assert from "node:assert/strict";
import test from "node:test";
import { parseKundliChatBirth, sameKundliChatBirth } from "../src/lib/kundli-chat-handoff";

test("a calculated kundali birth can be handed to chat", () => {
  const birth = parseKundliChatBirth(JSON.stringify({ date: "1994-04-14", time: "06:30", placeId: "in-ka" }));
  assert.deepEqual(birth, { date: "1994-04-14", time: "06:30", placeId: "in-ka" });
  assert.equal(sameKundliChatBirth(birth, { date: "1994-04-14", time: "06:30", placeId: "in-ka" }), true);
  assert.equal(sameKundliChatBirth(birth, { date: "1994-04-14", time: "07:00", placeId: "in-ka" }), false);
});

test("an incomplete kundali handoff is ignored so chat keeps the current birth flow", () => {
  assert.equal(parseKundliChatBirth(null), null);
  assert.equal(parseKundliChatBirth("{"), null);
  assert.equal(parseKundliChatBirth(JSON.stringify({ date: "1994-04-14", time: "06:30" })), null);
});
