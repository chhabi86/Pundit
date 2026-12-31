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
import { computeDayRashifal, RASHIFAL_ENGINE } from "../src/lib/jyotish/rashifal";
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
  assert.equal(RASHIFAL_ENGINE, "jyotih-sara-gochar-v8");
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
  const sunrises = new Set<string>();
  for (const placeId of places) {
    const place = placeById(placeId);
    assert.equal(place.id, placeId, placeId);
    const computed = computeDayRashifal(day, place);
    assert.equal(computed.entries.length, 12);
    assert.match(computed.panchang.sunriseNpt, /\d{2}:\d{2}/);
    for (const entry of computed.entries) {
      assert.ok(entry.body_en.length < 4000, `${placeId} ${entry.rashi} en ${entry.body_en.length}`);
      assert.ok(entry.body_ne.length < 4000, `${placeId} ${entry.rashi} ne ${entry.body_ne.length}`);
      assert.match(entry.body_ne, /शुभ रङ .+, शुभ अङ्क [०-९]+।$/);
      assert.match(entry.body_en, /Lucky colour [a-z]+, lucky number \d+\.$/);
      assert.doesNotMatch(entry.body_ne, /ज्योतिःसारःका होइनन्/);
      assert.doesNotMatch(entry.body_en, /not from Jyotih Sara/);
      assert.doesNotMatch(entry.body_en, /Career:|Finance:|Relationships:|Health:|house \d|in house|as daan|offer /);
      assert.doesNotMatch(entry.body_ne, /भाव \d|गोचर:|दान गर्नुहोस्/);
      assert.doesNotMatch(entry.body_en, /\d+\.\d+°/);
      assert.doesNotMatch(entry.body_ne, /\d+\.\d+°/);
      assert.doesNotMatch(entry.basis_ne, /[0-9]/);
      assert.equal(entry.influence_en, "");
      assert.equal(entry.influence_ne, "");
      assert.ok(entry.body_en.length < 700, `${placeId} ${entry.rashi} en ${entry.body_en.length}`);
      assert.ok(entry.body_ne.length < 700, `${placeId} ${entry.rashi} ne ${entry.body_ne.length}`);
      assert.match(entry.basis_en, new RegExp(place.timeZone.replace("/", "\\/")));
    }
    sunrises.add(`${place.timeZone} ${computed.panchang.sunriseNpt}`);
  }
  assert.ok(sunrises.size > 1, "different locations should not all share one sunrise");
});

test("rashifal prose does not repeat the same money or opposition theme", () => {
  const computed = computeDayRashifal("2026-12-26", placeById("etna-oh"));
  const colors = new Set<string>();
  for (const entry of computed.entries) {
    const moneyHits = entry.body_en.match(/\b(money|gain|wealth)\b/gi) ?? [];
    const oppositionHits = entry.body_en.match(/\b(opposition|hostility|quarrel)\b/gi) ?? [];
    assert.ok(moneyHits.length <= 1, `${entry.rashi} repeats money: ${entry.body_en}`);
    assert.ok(oppositionHits.length <= 1, `${entry.rashi} repeats opposition: ${entry.body_en}`);
    const guidance = entry.body_en.split(/Lucky colour/)[0] ?? "";
    assert.ok((guidance.match(/[.!?]/g) ?? []).length <= 3, entry.body_en);
    assert.ok((guidance.match(/[.!?]/g) ?? []).length >= 1, entry.body_en);
    assert.doesNotMatch(entry.body_en, /as daan|Today, offer/);
    assert.doesNotMatch(entry.body_ne, /दान गर्नुहोस्/);
    const color = entry.body_en.match(/Lucky colour ([a-z]+)/)?.[1];
    assert.ok(color, entry.body_en);
    colors.add(color);
  }
  assert.equal(colors.size, 12, "each rashi should have its own lucky colour");
});

test("consecutive rashifal days do not repeat the same text for any rashi", () => {
  const place = placeById("etna-oh");
  const days = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"];
  let previous = computeDayRashifal(days[0], place);
  for (const day of days.slice(1)) {
    const current = computeDayRashifal(day, place);
    for (let index = 0; index < 12; index += 1) {
      assert.notEqual(current.entries[index].body_ne, previous.entries[index].body_ne, `${day} ${current.entries[index].rashi} ne`);
      assert.notEqual(current.entries[index].body_en, previous.entries[index].body_en, `${day} ${current.entries[index].rashi} en`);
      assert.notEqual(current.entries[index].body_hi, previous.entries[index].body_hi, `${day} ${current.entries[index].rashi} hi`);
    }
    previous = current;
  }
});
