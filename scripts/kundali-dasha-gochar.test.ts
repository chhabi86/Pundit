import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { chatMarkdownParts } from "../src/lib/chat-markdown";
import { computeKundli } from "../src/lib/jyotish/chart";
import { buildChatKundali } from "../src/lib/chat-kundali";
import { placeById } from "../src/lib/places";

const place = placeById("etna-oh");
if (!place) throw new Error("Ohio place missing");

const chart = computeKundli({
  date: "1971-02-15",
  time: "15:00",
  latitude: place.latitude,
  longitude: place.longitude,
  utcOffsetMinutes: -300,
  place,
});

test("each mahadasha lists nine antardashas from the standard Vimshottari proportions", () => {
  assert.equal(chart.dasha.timeline.length, 9);
  for (const maha of chart.dasha.timeline) {
    assert.equal(maha.antardashas.length, 9);
    assert.equal(maha.antardashas[0]?.lord, maha.lord);
    assert.equal(maha.antardashas[0]?.start, maha.start);
    assert.equal(maha.antardashas.at(-1)?.end, maha.end);
  }
  const current = chart.dasha.timeline.find((row) => row.start === chart.dasha.currentMahadasha.start);
  const antar = current?.antardashas.find((row) => row.start === chart.dasha.currentAntardasha.start);
  assert.equal(antar?.lord, chart.dasha.currentAntardasha.lord);
  assert.equal(chart.dasha.currentAntardasha.lord, "budha");
  assert.ok(chart.dasha.currentPratyantar.lord);
});

test("today's gochar uses the chart lagna and Moon and is sent to chat", () => {
  assert.equal(chart.gochar.grahas.length, 9);
  assert.ok(chart.gochar.grahas.every((graha) => graha.houseFromLagna >= 1 && graha.houseFromMoon >= 1));
  const chat = buildChatKundali("1971-02-15", "15:00", "etna-oh");
  assert.equal(chat.dasha.mahadashas.length, 9);
  assert.equal(chat.dasha.mahadashas[0]?.antardashas.length, 9);
  assert.equal(chat.dasha.currentAntardasha.lord, chart.dasha.currentAntardasha.lord);
  assert.equal(chat.dasha.antardashas.find((row) => row.start === chart.dasha.currentAntardasha.start)?.lord, chart.dasha.currentAntardasha.lord);
  assert.equal(chat.dasha.currentPratyantar.lord, chart.dasha.currentPratyantar.lord);
  assert.equal(chat.gochar.grahas.length, 9);
});

test("the report table and the dasha summary use the same antardasha periods", () => {
  const examples = [
    { date: "1971-02-15", time: "15:00" },
    { date: "2024-06-06", time: "16:00" },
  ];
  for (const example of examples) {
    const sample = computeKundli({
      date: example.date,
      time: example.time,
      latitude: place.latitude,
      longitude: place.longitude,
      utcOffsetMinutes: -300,
      place,
    });
    assert.ok(sample.saral);
    assert.equal(sample.saral.vimshottari.length, sample.dasha.timeline.length);
    for (const [index, maha] of sample.dasha.timeline.entries()) {
      const report = sample.saral.vimshottari[index];
      assert.equal(report?.lord, maha.lord);
      assert.equal(report?.start, maha.start);
      assert.equal(report?.end, maha.end);
      assert.deepEqual(
        report?.antardashas.map((row) => ({ lord: row.lord, start: row.start, end: row.end })),
        maha.antardashas,
      );
    }
    const current = sample.saral.vimshottari.find((row) => row.start === sample.dasha.currentMahadasha.start);
    const tableNow = current?.antardashas.find((row) => row.lord === sample.dasha.currentAntardasha.lord && row.start === sample.dasha.currentAntardasha.start);
    assert.equal(tableNow?.lord, sample.dasha.currentAntardasha.lord);
    assert.equal(sample.saral.currentAntar.lord, sample.dasha.currentAntardasha.lord);
  }
});

test("the traditional chino carries BS dasha periods and marks the current ones", () => {
  const sample = computeKundli({
    date: "2024-06-06",
    time: "16:00",
    latitude: place.latitude,
    longitude: place.longitude,
    utcOffsetMinutes: -300,
    place,
  });
  assert.ok(sample.china);
  assert.equal(sample.china.vimshottariPeriods.length, 9);
  assert.equal(sample.china.vimshottariPeriods.filter((row) => row.current).length, 1);
  const current = sample.china.vimshottariPeriods.find((row) => row.current);
  assert.equal(current?.antardashas.filter((row) => row.current).length, 1);
  assert.match(current?.startNe ?? "", /गते/);
  assert.equal(sample.china.birthDate.includes("चिनाको दिन"), false);
  const nepali = renderToStaticMarkup(
    createElement(ChinaScroll, { china: sample.china, childName: "", fatherName: "", motherName: "", lang: "ne", sample: true }),
  );
  assert.doesNotMatch(nepali, /china-dasha-period-table/);
  assert.doesNotMatch(nepali, /दशा–अन्तरदशा तालिका/);
  assert.match(nepali, /विंशोत्तरी सामान्य/);
  assert.match(nepali, /विंशोत्तरी भुक्त/);
});

test("chat markdown marks bold spans and leaves raw HTML as text", () => {
  assert.deepEqual(chatMarkdownParts("**२०४७ नोभेम्बर ४** देखि"), [
    { type: "bold", value: "२०४७ नोभेम्बर ४" },
    { type: "text", value: " देखि" },
  ]);
  assert.deepEqual(chatMarkdownParts("<b>keep</b>"), [{ type: "text", value: "<b>keep</b>" }]);
});
