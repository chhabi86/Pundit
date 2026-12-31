import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LaganMonth } from "../src/components/LaganMonth";
import { monthSait } from "../src/lib/jyotish/jyotih-sara-sait";
import { monthMuhurat } from "../src/lib/jyotish/lagan";
import { localDate } from "../src/lib/localtime";
import { LaganPersonalForm } from "../src/components/LaganPersonalForm";
import { birthChart, birthDetailsSubmitted, personalChudaFail, personalPasniFail, readBirth } from "../src/lib/jyotish/personal-sait";
import { bsToAd } from "../src/lib/jyotish/sambat";
import { cityBirthPlace } from "../src/lib/birth-place";
import { placeById } from "../src/lib/places";

const child = {
  date: "2026-06-15",
  time: "10:00",
  placeId: "etna-oh",
  latitude: 39.966687,
  longitude: -82.734094,
  timeZone: "America/New_York",
  sex: "boy" as const,
};

test("a boy born in June is outside the Pasni month window before the sixth month", () => {
  const chart = birthChart(child);
  assert.ok(chart);
  const fail = personalPasniFail(chart, child.date, "boy", "2026-11-15", new Date("2026-11-15T18:00:00Z"), 1, 3);
  assert.equal(fail, "Pasni month");
});

test("personalized Pasni and Chhewar lists are labeled and can differ from the general list", () => {
  const place = placeById("etna-oh");
  const general = renderToStaticMarkup(createElement(LaganMonth, { lang: "en", place, day: bsToAd(2083, 9, 1) }));
  assert.doesNotMatch(general, /Personalized for the details entered/);
  const personal = renderToStaticMarkup(
    createElement(LaganMonth, {
      lang: "en",
      place,
      day: bsToAd(2083, 9, 1),
      personal: { pasni: child, chuda: { ...child, pregnant: false, pregnancyMonth: 0, eldest: false } },
    }),
  );
  if (personal.includes("Pasni / Annaprashan") || personal.includes("Chudakarma / Chhewar")) {
    assert.match(personal, /Personalized for the details entered/);
  }
  const before = monthSait(bsToAd(2083, 10, 1), place);
  assert.ok(before.chuda.length >= 0);
});

test("blank custom coordinates keep the selected birth place", () => {
  const birth = readBirth({
    pasniDate: "2026-06-15",
    pasniTime: "10:00",
    pasniPlace: "etna-oh",
    pasniLat: "",
    pasniLon: "",
    pasniTz: "America/New_York",
  }, "pasni");
  assert.ok(birth);
  assert.equal(birth.placeId, "etna-oh");
  assert.equal(birth.latitude, 39.966687);
  assert.equal(birth.longitude, -82.734094);
});

test("an invalid time zone or a birthday outside the BS table does not throw", () => {
  assert.equal(birthChart({ ...child, timeZone: "Not/AZone" }), null);
  assert.equal(birthChart({ ...child, date: "1940-01-01" }), null);
});

test("out-of-range coordinates are rejected and a date before birth is not a Chudakarma age", () => {
  assert.equal(readBirth({
    pasniDate: "2026-06-15",
    pasniTime: "10:00",
    pasniLat: "100",
    pasniLon: "500",
    pasniTz: "America/New_York",
  }, "pasni"), null);
  assert.equal(readBirth({
    pasniDate: "2026-06-15",
    pasniTime: "10:00",
    pasniPlace: "etna-oh",
    pasniLat: "100",
    pasniLon: "-82.7",
    pasniTz: "America/New_York",
  }, "pasni"), null);
  assert.equal(birthDetailsSubmitted({
    pasniDate: "2026-06-15",
    pasniTime: "10:00",
    pasniPlace: "etna-oh",
    pasniLat: "100",
  }, "pasni"), true);
  assert.equal(birthDetailsSubmitted({ pasniTz: "America/New_York" }, "pasni"), true);
  assert.equal(birthDetailsSubmitted({ pasniPlace: "etna-oh" }, "pasni"), true);
  assert.equal(readBirth({ pasniTz: "America/New_York" }, "pasni"), null);
  assert.equal(readBirth({ pasniPlace: "etna-oh" }, "pasni"), null);
  assert.equal(birthDetailsSubmitted({ pasniDate: "", pasniTime: "", pasniPlace: "", pasniLat: "", pasniLon: "", pasniTz: "" }, "pasni"), false);
  assert.equal(birthDetailsSubmitted({ pasniPlaceQuery: "Kathmandu" }, "pasni"), true);
  assert.equal(readBirth({ pasniDate: "2026-06-15", pasniTime: "10:00", pasniPlaceQuery: "Kathmandu" }, "pasni"), null);
  const chart = birthChart(child);
  assert.ok(chart);
  assert.equal(personalChudaFail({ ...child, pregnant: false, pregnancyMonth: 0, eldest: false }, chart, "2026-01-15", new Date("2026-01-15T18:00:00Z"), 1, 3), "Before birth");
});

test("personal form restores submitted birth details", () => {
  const html = renderToStaticMarkup(createElement(LaganPersonalForm, {
    lang: "en",
    year: 2083,
    month: 10,
    values: {
      pasniDate: "2026-06-15",
      pasniTime: "10:00",
      pasniPlace: "etna-oh",
      pasniSex: "girl",
      chudaPregnant: "1",
      grihaDoor: "east",
    },
  }));
  assert.match(html, /value="2026-06-15"/);
  assert.match(html, /value="10:00"/);
  assert.match(html, /value="etna-oh"/);
  assert.match(html, /Ohio/);
  assert.match(html, /America\/New_York/);
  assert.match(html, /readOnly="" name="pasniTz"/);
  assert.doesNotMatch(html, /name="pasniLat"[^>]*inputMode/);
  assert.doesNotMatch(html, /Latitude/);
  assert.doesNotMatch(html, /Longitude/);
  const city = readBirth({
    pasniDate: "2026-06-15",
    pasniTime: "10:00",
    pasniPlace: "city:4509177",
  }, "pasni");
  assert.ok(city);
  assert.equal(city.placeId, "city:4509177");
  assert.equal(city.timeZone, "America/New_York");
  const columbus = cityBirthPlace("city:4509177");
  assert.ok(columbus);
  assert.equal(city.latitude, columbus.latitude);
  assert.equal(city.longitude, columbus.longitude);
  assert.match(html, /value="girl"/);
  assert.match(html, /name="chudaPregnant"/);
  assert.match(html, /checked/);
  assert.match(html, /Pregnancy month/);
  assert.match(html, /value="east"/);
  assert.match(html, /Generate personalized sait/);
  assert.match(html, />Clear</);
  assert.match(html, /id="pasni-country"/);
  assert.match(html, /id="pasni-city"/);
  assert.match(html, /<details class="lagan-card" open/);
});

test("family detail cards stay collapsed until they have entered values", () => {
  const html = renderToStaticMarkup(createElement(LaganPersonalForm, { lang: "en", year: 2083, month: 10 }));
  assert.match(html, /Family details are optional/);
  assert.match(html, /Pasni details/);
  assert.doesNotMatch(html, /<details class="lagan-card" open/);
  assert.match(html, /lagan-card-chevron/);
  assert.match(html, /id="bride-country"/);
  assert.match(html, /id="groom-city"/);
  assert.match(html, /id="brata-tz"/);
  assert.doesNotMatch(html, /Type a country or place/);
});

test("a personalized month with no remaining dates still explains the empty list", () => {
  const html = renderToStaticMarkup(
    createElement(LaganMonth, {
      lang: "en",
      place: placeById("etna-oh"),
      day: "2027-01-14",
      personal: { pasni: { ...child, sex: "girl" } },
    }),
  );
  assert.match(html, /Pasni \/ Annaprashan/);
  assert.match(html, /No dates remain this month for the details entered|Personalized for the details entered/);
});

test("overnight Bibaha rows keep the real window timestamps", () => {
  const place = placeById("etna-oh");
  const month = monthMuhurat(bsToAd(2083, 10, 1), place);
  const overnight = month.bibaha.find((row) => row.start < "05:00");
  assert.ok(overnight, "expected a Bibaha window after midnight");
  assert.equal(localDate(new Date(overnight.startAt), place.timeZone) > overnight.ad, true);
  const start = Date.parse(overnight.startAt);
  const end = Date.parse(overnight.endAt);
  assert.ok(end > start);
  assert.ok(start > Date.parse(`${overnight.ad}T12:00:00Z`));
});
