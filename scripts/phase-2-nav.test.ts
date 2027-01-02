import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ACCOUNT_LINKS, breadcrumbsFor, chromeHrefs, EXISTING_PUBLIC_URLS, FOOTER_LINKS, PRIMARY_NAV, primaryHrefs } from "../src/lib/nav";
import { LANG_COOKIE } from "../src/lib/site";
import { PLACE_COOKIE } from "../src/lib/place";

test("the flat menu keeps the original production items, order, and labels", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((item) => item.en),
    [
      "Home",
      "Nepali Patro",
      "Lagan & Sait",
      "Festivals",
      "Ekadashi",
      "About",
      "Services",
      "Daily Rashifal",
      "Kundli",
      "Matching",
      "Ask a Question",
      "Jyotish",
      "Pandits",
      "Temples",
      "Book Appointment",
      "Contact",
    ],
  );
  assert.deepEqual(primaryHrefs(), [
    "/",
    "/patro",
    "/lagan",
    "/festivals",
    "/ekadashi",
    "/about",
    "/services",
    "/rashifal",
    "/kundli",
    "/matching",
    "/ask",
    "/jyotish",
    "/pandits",
    "/temples",
    "/book",
    "/contact",
  ]);
  assert.equal(PRIMARY_NAV.find((item) => item.href === "/patro")?.ne, "नेपाली पात्रो");
  assert.equal(PRIMARY_NAV.find((item) => item.href === "/book")?.hi, "समय लें");
  const hrefs = new Set(chromeHrefs());
  for (const href of ["/privacy", "/terms", "/register", "/provider", "/kundli"]) {
    assert.equal(hrefs.has(href), true, href);
  }
  assert.deepEqual(
    ACCOUNT_LINKS.map((item) => item.href),
    ["/provider", "/kundli"],
  );
});

test("breadcrumbs use the flat page name in three languages", () => {
  assert.deepEqual(
    breadcrumbsFor("/patro", "en").map((crumb) => crumb.label),
    ["Home", "Nepali Patro"],
  );
  assert.deepEqual(
    breadcrumbsFor("/kundli", "ne").map((crumb) => crumb.label),
    ["गृहपृष्ठ", "कुण्डली"],
  );
  assert.deepEqual(
    breadcrumbsFor("/temples", "hi").map((crumb) => crumb.label),
    ["होम", "मंदिर"],
  );
});

test("the header keeps the production Register button", () => {
  const header = readFileSync(new URL("../src/components/Header.tsx", import.meta.url), "utf8");
  assert.match(header, /href="\/register"/);
  assert.match(header, /register-cta/);
  assert.match(header, /Pandit · Jyotish · Temple/);
  assert.match(header, /पण्डित · ज्योतिषी · मन्दिर/);
  assert.match(header, /पंडित · ज्योतिष · मंदिर/);
  assert.match(header, /mobile-nav/);
  assert.match(header, /MobileNav/);
  assert.doesNotMatch(header, /site-drawer/);
});

test("phone navigation keeps every current page reachable", async () => {
  const { moreMenuItems, placeChipLabel } = await import("../src/lib/mobile-nav");
  const labels = moreMenuItems(false).map((item) => item.en);
  for (const label of ["Ekadashi", "About", "Services", "Ask a Question", "Jyotish", "Book Appointment", "Contact", "Register", "Provider sign-in", "Privacy policy", "Premium access"]) {
    assert.equal(labels.includes(label), true, label);
  }
  if (FOOTER_LINKS.some((item) => item.href === "/terms")) {
    assert.equal(labels.includes("Terms of Use"), true);
  }
  for (const label of ["Lagan & Sait", "Festivals", "Matching", "Pandits", "Temples"]) {
    assert.equal(labels.includes(label), false, label);
  }
  assert.equal(moreMenuItems(true).some((item) => item.en === "Premium access"), false);
  assert.equal(placeChipLabel("etna-oh", "en"), "Ohio, US");
});

test("language and place cookies keep their names", () => {
  assert.equal(LANG_COOKIE, "bajgain_lang");
  assert.equal(PLACE_COOKIE, "bajgain_place");
  const language = readFileSync(new URL("../src/app/api/language/route.ts", import.meta.url), "utf8");
  const place = readFileSync(new URL("../src/app/api/place/route.ts", import.meta.url), "utf8");
  const middleware = readFileSync(new URL("../src/middleware.ts", import.meta.url), "utf8");
  assert.match(language, /LANG_COOKIE/);
  assert.match(place, /PLACE_COOKIE/);
  assert.match(middleware, /LANG_COOKIE/);
  assert.match(middleware, /x-mandav-path/);
});

test("the existing public URL list still includes the directory and register routes", () => {
  for (const href of ["/pandits/book", "/jyotish/join", "/register/temple"]) {
    assert.equal(EXISTING_PUBLIC_URLS.includes(href), true, href);
  }
});
