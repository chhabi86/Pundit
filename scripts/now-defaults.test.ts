import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { KundliForm } from "../src/components/KundliForm";
import { LaganPersonalForm } from "../src/components/LaganPersonalForm";
import { MatchForm } from "../src/components/MatchForm";
import { QuestionForm } from "../src/components/QuestionForm";
import { nowInZone } from "../src/lib/localtime";
import { t } from "../src/lib/i18n";
import { pageCopy, websiteJsonLd } from "../src/lib/seo";

test("current local date and time follow the selected place timezone", () => {
  const instant = new Date("2026-12-29T16:26:00Z");
  assert.deepEqual(nowInZone("America/New_York", instant), { date: "2026-12-29", time: "11:26" });
  assert.deepEqual(nowInZone("Asia/Kathmandu", instant), { date: "2026-12-29", time: "22:11" });
  assert.match(nowInZone("America/New_York", instant).time, /^\d{2}:\d{2}$/);
});

test("kundli, matching, ask, and lagan forms show the current date and time as values", () => {
  const kundli = renderToStaticMarkup(createElement(KundliForm, {
    lang: "en",
    placeId: "etna-oh",
    sampleChina: null,
    defaultDate: "2026-12-29",
    defaultTime: "11:26",
  }));
  assert.match(kundli, /id="date"[^>]*value="2026-12-29"/);
  assert.match(kundli, /id="time"[^>]*value="11:26"/);
  assert.match(kundli, /Showing the kundli for the current date and time/);

  const matching = renderToStaticMarkup(createElement(MatchForm, {
    lang: "ne",
    placeId: "etna-oh",
    defaultDate: "2026-12-29",
    defaultTime: "11:26",
  }));
  assert.match(matching, /id="groom_date"[^>]*value="2026-12-29"/);
  assert.match(matching, /id="bride_time"[^>]*value="11:26"/);

  const ask = renderToStaticMarkup(createElement(QuestionForm, {
    lang: "en",
    defaultDate: "2026-12-29",
    defaultTime: "11:26",
  }));
  assert.match(ask, /id="birth_date"[^>]*value="2026-12-29"/);
  assert.match(ask, /id="birth_time"[^>]*value="11:26"/);

  const lagan = renderToStaticMarkup(createElement(LaganPersonalForm, {
    lang: "en",
    year: 2026,
    month: 12,
    defaultDate: "2026-12-29",
    defaultTime: "11:26",
  }));
  assert.match(lagan, /name="pasniDate"[^>]*value="2026-12-29"/);
  assert.match(lagan, /name="groomTime"[^>]*value="11:26"/);
  assert.doesNotMatch(lagan, /<details class="lagan-card" open/);
});

test("public page titles and descriptions name the brand in both languages", () => {
    const paths = ["/", "/patro", "/rashifal", "/lagan", "/kundli", "/matching", "/festivals", "/ekadashi", "/temples", "/pandits", "/pandits/book", "/pandits/join", "/jyotish", "/jyotish/join", "/ask", "/book", "/about", "/privacy", "/services", "/contact"];
  for (const path of paths) {
    const en = pageCopy(path, "en");
    const ne = pageCopy(path, "ne");
    const hi = pageCopy(path, "hi");
    assert.match(en.title, /Mandav Panchang/);
    assert.match(en.description, /Mandav Panchang/);
    assert.match(ne.title, /माण्डव पञ्चाङ्ग/);
    assert.match(ne.description, /माण्डव पञ्चाङ्ग/);
    assert.match(hi.title, /माण्डव पंचांग/);
    assert.match(hi.description, /माण्डव पंचांग/);
  }
  assert.equal(pageCopy("/", "en").title, "Mandav Panchang – Nepali Patro, Rashifal, Lagan & Kundli");
  assert.equal(pageCopy("/", "ne").title, "माण्डव पञ्चाङ्ग – नेपाली पात्रो, राशिफल, लगन र कुण्डली");
  assert.equal(pageCopy("/", "en").description, "Mandav Panchang — Jyotish, pandits and purohits, temples, patro and daily rashifal.");
  assert.equal(pageCopy("/", "ne").description, "माण्डव पञ्चाङ्ग — ज्योतिष, पण्डित-पुरोहित, मन्दिर, पात्रो र दैनिक राशिफल।");
  assert.match(t("en", "heroLead"), /pandits and purohits/);
  assert.match(t("en", "heroLead"), /find temples near you/);
  assert.match(t("ne", "heroLead"), /पण्डित र पुरोहित/);
  assert.match(t("ne", "heroLead"), /मन्दिर पत्ता लगाउन/);
  assert.equal(pageCopy("/patro", "en").title, "Nepali Patro (Bikram Sambat calendar) – Mandav Panchang");
  assert.equal(pageCopy("/rashifal", "en").title, "Aajako Rashifal / Daily Horoscope – Mandav Panchang");
  assert.deepEqual(websiteJsonLd(), {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Mandav Panchang",
    alternateName: ["माण्डव पञ्चाङ्ग", "माण्डव पंचांग"],
    url: "https://mandavpanchang.com",
  });
});
