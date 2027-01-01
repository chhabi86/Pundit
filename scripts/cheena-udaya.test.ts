import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";

function chinaFor(date: string, time: string) {
  const birth = birthPlaceFromId("us-pa", date, time);
  assert.ok(birth);
  const chart = computeKundli({
    date,
    time,
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  });
  assert.ok(chart.china);
  return chart.china;
}

function pala(value: { ghati: string; pala: string }) {
  return Number(value.ghati) * 60 + Number(value.pala);
}

test("Lancaster afternoon Cheena keeps the sunrise nakshatra when it ends after ishtakala", () => {
  const china = chinaFor("2026-10-02", "16:22");
  assert.equal(china.dayBirth, true);
  assert.equal(china.varaEn, "Shukravar");
  assert.equal(china.nakshatraEn, "Mrigashira");
  assert.equal(china.tithiEn, "7");
  assert.equal(china.yogaEn, "Variyan");
  assert.equal(china.karanaEn, "Bava");
  assert.equal(china.nakChoice, "tasya");
  assert.equal(china.birthNakshatraEn, "Mrigashira");
  assert.equal(china.padaEn, "4");
  assert.equal(china.syllableEn, "Ki");
  assert.ok(pala(china.pratodayaEn) < china.nakshatraEnd.ghati * 60 + china.nakshatraEnd.pala);
  assert.match(china.nakCompareEn, /tasya/);
});

test("Lancaster night birth uses para tithi and nakshatra after the sunrise ones end", () => {
  const china = chinaFor("2026-10-02", "23:30");
  assert.equal(china.dayBirth, false);
  assert.equal(china.tithiEn, "8");
  assert.equal(china.birthTithiEn, "Ashtami");
  assert.equal(china.tithiChoice, "para");
  assert.equal(china.nakshatraEn, "Ardra");
  assert.equal(china.birthNakshatraEn, "Ardra");
  assert.equal(china.nakChoice, "para");
  assert.equal(china.padaEn, "2");
  assert.equal(china.syllableEn, "Gha");
  const dinaman = china.dinamanEn.match(/(\d+) ghati (\d+) pala/);
  const night = china.ratrauEn;
  assert.ok(dinaman && night);
  assert.equal(pala(china.pratodayaEn), Number(dinaman[1]) * 60 + Number(dinaman[2]) + Number(night.ghati) * 60 + Number(night.pala));
});

test("after-midnight birth stays on the previous sunrise day", () => {
  const china = chinaFor("2026-10-03", "02:30");
  assert.equal(china.birthDate, "2026-10-02");
  assert.equal(china.clockDate, "2026-10-03");
  assert.equal(china.clockDateDiffers, true);
  assert.equal(china.varaEn, "Shukravar");
  assert.equal(china.birthTithiEn, "Ashtami");
  assert.equal(china.birthNakshatraEn, "Ardra");
  assert.equal(china.tithiChoice, "para");
  assert.equal(china.nakChoice, "para");
  const nepali = renderToStaticMarkup(
    createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "ne" }),
  );
  const text = nepali.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.doesNotMatch(text, /[0-9]/);
  assert.match(text, /तिथौ ७ सप्तमी तिथि घटी ३८ पला ३२ परतो ८ अष्टमी तिथौ जन्म/);
  assert.match(text, /नक्षत्रे ५ मृगशिरा नक्षत्र घटी २५ पला ५० परतो ६ आर्द्रा नक्षत्रे जन्म/);
  assert.match(nepali, /प्रातोदया इष्टकाल/);
  assert.match(text, /परतो ८ अष्टमी तिथौ जन्म/);
  assert.match(text, /परतो ६ आर्द्रा नक्षत्रे जन्म/);
  assert.doesNotMatch(nepali, /तस्य पर|तस्या पर|उदय तिथि|उदय नक्षत्र/);
  assert.match(nepali, /जन्म मिति <b><span class="china-num">२०२६-१०-०३<\/span><\/b>/);
  assert.doesNotMatch(nepali, /चिनाको दिन|घडीको मिति/);
  assert.match(text, /शुक्रबार/);
});
