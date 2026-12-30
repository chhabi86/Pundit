import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import {
  accessExpiry,
  asciiDigits,
  featureGated,
  hashCode,
  normalizeContact,
  parseFeatures,
} from "../src/lib/premium";
import { PREMIUM_PRINT_SIGNATURE, showPremiumPrintSignature } from "../src/lib/premium-signature";

test("premium contacts, hashes, and the default feature list stay stable", () => {
  assert.deepEqual(normalizeContact(" Hari@Example.COM "), { contact: "hari@example.com", kind: "email" });
  assert.equal(normalizeContact("not-a-contact"), null);
  assert.equal(asciiDigits("१२३४५६"), "123456");
  assert.equal(hashCode("123456", "pepper"), hashCode("१२३४५६", "pepper"));
  assert.notEqual(hashCode("123456", "pepper"), hashCode("123456", "other"));
  assert.deepEqual(parseFeatures(""), []);
  assert.equal(featureGated({ gating: false, features: ["page_print"] }, "page_print"), false);
  assert.equal(featureGated({ gating: true, features: ["page_print"] }, "page_print"), true);
  const issued = new Date("2026-12-30T12:00:00Z");
  assert.equal(accessExpiry(issued).toISOString(), "2026-12-31T12:00:00.000Z");
});

test("the print signature appears only for premium access while gating is on", () => {
  assert.equal(showPremiumPrintSignature({ gating: false, unlocked: true }), false);
  assert.equal(showPremiumPrintSignature({ gating: true, unlocked: false }), false);
  assert.equal(showPremiumPrintSignature({ gating: true, unlocked: true }), true);
  assert.equal(PREMIUM_PRINT_SIGNATURE.en, "All calculations and information shown here have been reviewed and approved by Jyotishi Harisaran Bajgai.");
  assert.equal(PREMIUM_PRINT_SIGNATURE.ne, "यहाँ देखाइएका सबै गणना र जानकारी ज्योतिषी हरिशरण बजगाईद्वारा जाँच गरी स्वीकृत गरिएका हुन्।");
  assert.equal(PREMIUM_PRINT_SIGNATURE.hi, "यहाँ दी गई सभी गणनाएँ और जानकारी ज्योतिषी हरिशरण बजगाई द्वारा जाँची और स्वीकृत की गई हैं।");

  const birth = birthPlaceFromId("np-bagmati", "1994-04-14", "06:30");
  assert.ok(birth);
  const china = computeKundli({
    date: "1994-04-14",
    time: "06:30",
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  }).china;
  assert.ok(china);
  const free = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "en", printId: "china-scroll" }),
  );
  const signed = renderToStaticMarkup(
    createElement(ChinaScroll, {
      china,
      childName: "",
      fatherName: "",
      motherName: "",
      lang: "ne",
      printId: "china-scroll",
      signed: true,
    }),
  );
  assert.equal(free.includes("premium-print-signature"), false);
  assert.equal(free.includes("approval-banner-print"), true);
  assert.equal(signed.includes(PREMIUM_PRINT_SIGNATURE.ne), true);
  assert.equal(signed.split(PREMIUM_PRINT_SIGNATURE.ne).length - 1, 2);
});
