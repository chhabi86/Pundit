import assert from "node:assert/strict";
import test from "node:test";
import { GOCHAR_GOOD } from "../src/lib/jyotish/constants";
import {
  GRAHA_DAAN,
  gocharPhala,
  isGocharFavorable,
  phalaPortion,
  type GocharPlanet,
} from "../src/lib/jyotish/jyotih-sara-gochar";
import { computeDayRashifal, dailyDaanPlanet, RASHIFAL_ENGINE } from "../src/lib/jyotish/rashifal";
import { practicalPhala } from "../src/lib/jyotish/jyotih-sara-gochar";
import { placeById } from "../src/lib/places";

const PLANETS: GocharPlanet[] = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"];

const CHANDRA = [
  "उत्तम भोजन",
  "धनक्षय",
  "लाभ",
  "कुक्षिपीडा",
  "कार्यनाश",
  "लाभ",
  "धन",
  "रोग",
  "राजभय",
  "सुख",
  "लाभ",
  "शोक",
];

test("engine version regenerates cached rashifal", () => {
  assert.equal(RASHIFAL_ENGINE, "jyotih-sara-gochar-v3");
});

test("Jyotih Sara gives twelve house results for all nine grahas", () => {
  for (const planet of PLANETS) {
    for (let house = 1; house <= 12; house += 1) {
      const phala = gocharPhala(planet, house);
      assert.ok(phala.ne.length > 0, `${planet} ${house} ne`);
      assert.ok(phala.en.length > 0, `${planet} ${house} en`);
      assert.ok(phala.chartNe.length > 0, `${planet} ${house} chart`);
    }
  }
});

test("Chandra house results match Jyotih Sara verse 2", () => {
  CHANDRA.forEach((ne, index) => {
    assert.equal(gocharPhala("chandra", index + 1).ne, ne);
  });
  assert.equal(gocharPhala("chandra", 1).en, "good food");
  assert.equal(gocharPhala("chandra", 2).en, "loss of wealth");
  assert.deepEqual(GOCHAR_GOOD.chandra, [1, 3, 6, 7, 10, 11]);
});

test("Shani in the 5th is happiness from children, and Mangal verse differs from the chart", () => {
  assert.equal(gocharPhala("shani", 5).ne, "पुत्रदेखि सुख");
  assert.equal(gocharPhala("shani", 5).chartNe, "पुत्रसुख");
  assert.equal(isGocharFavorable("shani", 5), true);
  assert.equal(gocharPhala("mangal", 5).ne, "धननाश");
  assert.equal(gocharPhala("mangal", 5).chartNe, "द्रव्य");
  assert.equal(gocharPhala("mangal", 5).differs, true);
  assert.equal(gocharPhala("mangal", 6).ne, "धनको हानि");
  assert.equal(gocharPhala("mangal", 6).chartNe, "धन");
  assert.equal(gocharPhala("mangal", 10).ne, "लाभ");
  assert.equal(gocharPhala("mangal", 10).chartNe, "शोक");
  assert.equal(gocharPhala("shani", 3).differs, true);
  assert.equal(gocharPhala("shani", 4).differs, true);
  assert.equal(gocharPhala("shani", 9).differs, true);
});

test("verse 22 weights the degree inside the sign", () => {
  assert.equal(phalaPortion("surya", 4).active, true);
  assert.equal(phalaPortion("surya", 14).active, false);
  assert.equal(phalaPortion("mangal", 9.9).active, true);
  assert.equal(phalaPortion("mangal", 10).active, false);
  assert.equal(phalaPortion("guru", 12).active, false);
  assert.equal(phalaPortion("guru", 24).active, true);
  assert.equal(phalaPortion("shukra", 5).active, false);
  assert.equal(phalaPortion("shukra", 21).active, true);
  assert.equal(phalaPortion("chandra", 19).active, false);
  assert.equal(phalaPortion("chandra", 20).active, true);
  assert.equal(phalaPortion("shani", 29).active, true);
  assert.equal(phalaPortion("budha", 1).active, true);
  assert.equal(phalaPortion("budha", 15).active, true);
  assert.equal(phalaPortion("budha", 28).active, true);
  assert.ok(phalaPortion("surya", 14).weight < phalaPortion("surya", 4).weight);
});

test("every house has a short practical reading", () => {
  for (const planet of PLANETS) {
    for (let house = 1; house <= 12; house += 1) {
      const text = practicalPhala(planet, house);
      assert.ok(text.ne.length > 8);
      assert.ok(text.en.length > 8);
      assert.doesNotMatch(text.ne, /भाव/);
      assert.doesNotMatch(text.en, /house/i);
    }
  }
});

test("daan items come from the Jyotih Sara navagraha chart", () => {
  assert.match(GRAHA_DAAN.chandra.ne, /चामल/);
  assert.match(GRAHA_DAAN.chandra.ne, /दही/);
  assert.match(GRAHA_DAAN.chandra.ne, /सेतो वस्त्र/);
  assert.match(GRAHA_DAAN.surya.ne, /गहूँ/);
  assert.match(GRAHA_DAAN.surya.ne, /गुड़/);
  assert.match(GRAHA_DAAN.mangal.ne, /मसूर/);
  assert.match(GRAHA_DAAN.mangal.ne, /ताँबो/);
});

const places = ["etna-oh", "np-bagmati", "bt-thimphu", "gb-eng", "au-nsw", "ae-az"] as const;

test("daily rashifal uses Jyotih Sara text for several locations and stays under the editor limit", () => {
  const day = "2026-12-26";
  const bodies = new Set<string>();
  for (const placeId of places) {
    const place = placeById(placeId);
    assert.equal(place.id, placeId, placeId);
    const computed = computeDayRashifal(day, place);
    assert.equal(computed.entries.length, 12);
    assert.match(computed.panchang.sunriseNpt, /\d{2}:\d{2}/);
    for (const entry of computed.entries) {
      assert.ok(entry.body_en.length < 4000, `${placeId} ${entry.rashi} en ${entry.body_en.length}`);
      assert.ok(entry.body_ne.length < 4000, `${placeId} ${entry.rashi} ne ${entry.body_ne.length}`);
      assert.match(entry.body_ne, /ज्योतिःसारःका होइनन्/);
      assert.match(entry.body_en, /not from Jyotih Sara/);
      assert.doesNotMatch(entry.body_en, /Career:|Finance:|Relationships:|Health:|house \d|in house/);
      assert.doesNotMatch(entry.body_ne, /भाव \d|गोचर:/);
      assert.doesNotMatch(entry.body_en, /\d+\.\d+°/);
      assert.doesNotMatch(entry.body_ne, /\d+\.\d+°/);
      assert.equal(entry.influence_en, "");
      assert.equal(entry.influence_ne, "");
      assert.ok(entry.body_en.length < 700, `${placeId} ${entry.rashi} en ${entry.body_en.length}`);
      assert.ok(entry.body_ne.length < 700, `${placeId} ${entry.rashi} ne ${entry.body_ne.length}`);
      assert.match(entry.basis_en, new RegExp(place.timeZone.replace("/", "\\/")));
      const moon = computed.positions.find((item) => item.id === "chandra");
      assert.ok(moon);
      const rashiIndex = computed.entries.findIndex((item) => item.rashi === entry.rashi);
      const moonHouse = ((moon.rashi - rashiIndex + 12) % 12) + 1;
      const moonFull = moon.degree >= 20;
      if (moonFull && !gocharPhala("chandra", moonHouse).favorable) {
        assert.equal(dailyDaanPlanet(computed.positions, rashiIndex), "chandra");
        assert.match(entry.body_ne, /चामल/);
        assert.match(entry.body_en, /rice/);
        assert.match(entry.body_en, /as daan/);
      }
    }
    bodies.add(computed.entries[0]?.body_en ?? "");
  }
  assert.ok(bodies.size > 1, "different locations should not all share one sunrise reading");
});

test("rashifal prose does not repeat the same money or opposition theme", () => {
  const computed = computeDayRashifal("2026-12-26", placeById("etna-oh"));
  const colors = new Set<string>();
  const daans = new Set<string>();
  for (const entry of computed.entries) {
    const moneyHits = entry.body_en.match(/\b(money|gain|wealth)\b/gi) ?? [];
    const oppositionHits = entry.body_en.match(/\b(opposition|hostility|quarrel)\b/gi) ?? [];
    assert.ok(moneyHits.length <= 1, `${entry.rashi} repeats money: ${entry.body_en}`);
    assert.ok(oppositionHits.length <= 1, `${entry.rashi} repeats opposition: ${entry.body_en}`);
    const guidance = entry.body_en.split(/Today, offer|Lucky colour/)[0] ?? "";
    assert.ok((guidance.match(/[.!?]/g) ?? []).length <= 3, entry.body_en);
    assert.ok((guidance.match(/[.!?]/g) ?? []).length >= 1, entry.body_en);
    const color = entry.body_en.match(/Lucky colour ([a-z]+)/)?.[1];
    assert.ok(color, entry.body_en);
    colors.add(color);
    const daan = entry.body_en.match(/offer (.+) as daan/)?.[1] ?? "";
    daans.add(daan);
    const rashiIndex = computed.entries.findIndex((item) => item.rashi === entry.rashi);
    const planet = dailyDaanPlanet(computed.positions, rashiIndex);
    if (planet) {
      assert.ok(["chandra", "surya", "mangal", "budha", "shukra", "guru", "shani", "rahu", "ketu"].includes(planet));
      assert.notEqual(planet, "rahu");
      assert.notEqual(planet, "ketu");
    }
  }
  assert.equal(colors.size, 12, "each rashi should have its own lucky colour");
  assert.ok(daans.size > 1, "daan should vary by rashi");
  assert.equal([...daans].some((item) => /cat's eye|hessonite/.test(item)), false);
});
