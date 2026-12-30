import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ACCOUNT_LINKS, breadcrumbsFor, chromeHrefs, EXISTING_PUBLIC_URLS, PRIMARY_NAV, primaryHrefs } from "../src/lib/nav";
import { LANG_COOKIE } from "../src/lib/site";
import { PLACE_COOKIE } from "../src/lib/place";

test("grouped navigation keeps every previous public URL reachable", () => {
  const hrefs = new Set(chromeHrefs());
  for (const href of [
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
    "/privacy",
    "/register",
    "/provider",
  ]) {
    assert.equal(hrefs.has(href), true, href);
  }
  assert.deepEqual(
    PRIMARY_NAV.map((entry) => (entry.kind === "link" ? entry.en : entry.en)),
    ["Home", "Panchang", "Jyotish", "Directory", "Services", "Book Consultation"],
  );
  assert.deepEqual(primaryHrefs(), [
    "/",
    "/patro",
    "/lagan",
    "/festivals",
    "/ekadashi",
    "/rashifal",
    "/kundli",
    "/matching",
    "/ask",
    "/pandits",
    "/jyotish",
    "/temples",
    "/services",
    "/book",
  ]);
  assert.deepEqual(
    ACCOUNT_LINKS.map((item) => item.href),
    ["/provider", "/kundli"],
  );
});

test("breadcrumbs name the section and keep the three languages", () => {
  assert.deepEqual(
    breadcrumbsFor("/patro", "en").map((crumb) => crumb.label),
    ["Home", "Panchang", "Nepali Patro"],
  );
  assert.deepEqual(
    breadcrumbsFor("/kundli", "ne").map((crumb) => crumb.label),
    ["गृहपृष्ठ", "ज्योतिष", "कुण्डली र चिना"],
  );
  assert.deepEqual(
    breadcrumbsFor("/temples", "hi").map((crumb) => crumb.label),
    ["होम", "निर्देशिका", "मंदिर खोजें"],
  );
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
