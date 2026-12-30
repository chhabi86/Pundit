import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import { cheenaLagnaLine, drekkanaSignIndex } from "../src/lib/jyotish/cheena-lines";
import { drekkanaNumber, drekkanaSign, horaSign, navamshaSign } from "../src/lib/jyotish/varga";
import { RASHIS } from "../src/lib/rashis";

const NAVAMSHA = 30 / 9;

test("hora boundaries follow the Parashari odd and even sign rule", () => {
  assert.equal(horaSign(0, 0), 4);
  assert.equal(horaSign(0, 14.999), 4);
  assert.equal(horaSign(0, 15), 3);
  assert.equal(horaSign(0, 29.999), 3);
  assert.equal(horaSign(1, 0), 3);
  assert.equal(horaSign(1, 14.999), 3);
  assert.equal(horaSign(1, 15), 4);
  assert.equal(horaSign(1, 29.999), 4);
  assert.equal(horaSign(9, 0), 3);
  assert.equal(horaSign(8, 15), 3);
});

test("drekkana boundaries stay on the sign, then the 5th and the 9th", () => {
  assert.equal(drekkanaNumber(0), 1);
  assert.equal(drekkanaNumber(9.999), 1);
  assert.equal(drekkanaNumber(10), 2);
  assert.equal(drekkanaNumber(19.999), 2);
  assert.equal(drekkanaNumber(20), 3);
  assert.equal(drekkanaNumber(29.999), 3);
  assert.equal(drekkanaSign(9, 0), 9);
  assert.equal(drekkanaSign(9, 10), 1);
  assert.equal(drekkanaSign(9, 20), 5);
  assert.equal(drekkanaSign(9, 10), drekkanaSignIndex(9, 2));
  assert.equal(drekkanaSign(9, 20), drekkanaSignIndex(9, 3));
});

test("navamsha boundaries fall every 3 degrees 20 minutes", () => {
  assert.equal(navamshaSign(0, 0), 0);
  assert.equal(navamshaSign(0, NAVAMSHA - 1e-6), 0);
  assert.equal(navamshaSign(0, NAVAMSHA), 1);
  assert.equal(navamshaSign(0, NAVAMSHA * 2), 2);
  assert.equal(navamshaSign(0, 29.999), 8);
  assert.equal(navamshaSign(1, 0), 9);
  assert.equal(navamshaSign(1, NAVAMSHA), 10);
  assert.equal(navamshaSign(2, 0), 6);
  assert.equal(navamshaSign(3, 0), 3);
  assert.equal(navamshaSign(9, 21 + 8 / 60), 3);
});

test("the Cheena varga charts use the lagna division as the ascendant and match the Cheena line", () => {
  const birth = birthPlaceFromId("us-pa", "2026-10-02", "16:22");
  assert.ok(birth);
  const chart = computeKundli({
    date: "2026-10-02",
    time: "16:22",
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  });
  assert.ok(chart.china);
  const china = chart.china;
  const lagnaRashi = chart.positions ? Math.floor(chart.lagna / 30) : 0;
  const lagnaDegree = chart.lagna % 30;
  assert.equal(china.horaChart[0].rashiNumber, String(horaSign(lagnaRashi, lagnaDegree) + 1));
  assert.equal(china.drekkanaChart[0].rashiNumber, String(drekkanaSign(lagnaRashi, lagnaDegree) + 1));
  assert.equal(china.navamshaChart[0].rashiNumber, String(navamshaSign(lagnaRashi, lagnaDegree) + 1));
  assert.equal(china.amshaChart[0].rashiNumber, china.lagnaChart[0].rashiNumber);
  assert.equal(RASHIS[Number(china.drekkanaChart[0].rashiNumber) - 1].ne, cheenaLagnaLine(china).match(/द्रेष्काणे [०-९]+ (\S+) द्रेष्काणे/)?.[1]);
  assert.equal(china.navamsha, RASHIS[Number(china.navamshaChart[0].rashiNumber) - 1].ne);
  assert.match(china.amshaChart[0].planets[0], new RegExp(`^ल ${china.lagnaDegree}$`));
  assert.ok(china.amshaChart.some((house) => house.planets.some((planet) => planet.includes("°"))));

  for (const lang of ["ne", "hi", "en"] as const) {
    const html = renderToStaticMarkup(createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang }));
    if (lang === "en") {
      assert.match(html, /Hora/);
      assert.match(html, /Drekkana/);
      assert.match(html, /Degree/);
      assert.match(html, /Navamsha/);
      assert.match(html, /La /);
    } else {
      assert.match(html, /होरा कुण्डली/);
      assert.match(html, /द्रेष्काण कुण्डली/);
      assert.match(html, /अंश कुण्डली/);
      assert.match(html, /नवांश कुण्डली/);
    }
    const lagnaAt = html.indexOf(lang === "en" ? ">Lagna<" : ">लग्न<");
    const rashiAt = html.indexOf(lang === "en" ? ">Rashi<" : ">राशि<");
    const horaAt = html.indexOf(lang === "en" ? ">Hora<" : ">होरा कुण्डली<");
    const drekkanaAt = html.indexOf(lang === "en" ? ">Drekkana<" : ">द्रेष्काण कुण्डली<");
    const degreeAt = html.indexOf(lang === "en" ? ">Degree<" : ">अंश कुण्डली<");
    const navamshaAt = html.indexOf(lang === "en" ? ">Navamsha<" : ">नवांश कुण्डली<");
    assert.ok(lagnaAt < rashiAt && rashiAt < horaAt && horaAt < drekkanaAt && drekkanaAt < degreeAt && degreeAt < navamshaAt);
  }
});
