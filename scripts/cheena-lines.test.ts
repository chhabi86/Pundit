import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ChinaScroll } from "../src/components/ChinaScroll";
import { birthPlaceFromId } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import {
  CHEENA_GANA,
  CHEENA_KARANA,
  CHEENA_NADI,
  CHEENA_NAKSHATRA,
  CHEENA_RASHI,
  CHEENA_VARNA,
  CHEENA_YOGA,
  CHEENA_YONI,
  cheenaKarana,
  cheenaKaranaLine,
  cheenaLagnaLine,
  cheenaNakshatraLine,
  cheenaNumber,
  cheenaRashiLine,
  cheenaTithiLine,
  cheenaYogaLine,
  cheenaYoni,
  drekkanaSignIndex,
} from "../src/lib/jyotish/cheena-lines";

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

function plain(html: string) {
  return html.replace(/<[^>]+>/g, "");
}

test("Cheena numbering tables follow the approved lists", () => {
  assert.deepEqual(CHEENA_NAKSHATRA, [
    "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा",
    "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा",
    "मूल", "पूर्वाषाढा", "उत्तराषाढा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वाभाद्रपदा", "उत्तराभाद्रपदा", "रेवती",
  ]);
  assert.equal(CHEENA_NAKSHATRA[0], "अश्विनी");
  assert.equal(CHEENA_NAKSHATRA[26], "रेवती");
  assert.equal(CHEENA_YOGA[0], "विष्कुम्भ");
  assert.equal(CHEENA_YOGA[17], "वरीयान");
  assert.equal(CHEENA_YOGA[26], "वैधृति");
  assert.deepEqual([...CHEENA_KARANA], ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि", "शकुनि", "चतुष्पद", "नाग", "किंस्तुघ्न"]);
  assert.deepEqual([...CHEENA_VARNA], ["ब्राह्मण", "क्षत्रिय", "वैश्य", "शूद्र"]);
  assert.deepEqual([...CHEENA_YONI], ["अश्व", "गज", "मेष", "सर्प", "श्वान", "मार्जार", "मूषक", "गौ", "महिष", "व्याघ्र", "मृग", "वानर", "नकुल", "सिंह"]);
  assert.deepEqual([...CHEENA_GANA], ["देव", "मनुष्य", "राक्षस"]);
  assert.deepEqual([...CHEENA_NADI], ["आद्य", "मध्य", "अन्त्य"]);
  assert.deepEqual(CHEENA_RASHI, ["मेष", "वृषभ", "मिथुन", "कर्कट", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"]);
  assert.equal(cheenaNumber(CHEENA_NAKSHATRA, "मृगशिरा").number, "५");
  assert.equal(cheenaNumber(CHEENA_YOGA, "वरीयान").number, "१८");
  assert.equal(cheenaKarana("बव").number, "१");
  assert.equal(cheenaKarana("चतुष्पाद").name, "चतुष्पद");
  assert.equal(cheenaKarana("चतुष्पाद").number, "९");
  assert.equal(cheenaKarana("किंस्तुघ्न").number, "११");
  assert.equal(cheenaYoni("गो").name, "गौ");
  assert.equal(cheenaYoni("गौ").number, "८");
  assert.equal(cheenaYoni("अज").name, "मेष");
  assert.equal(cheenaYoni("बिलाव").name, "मार्जार");
  assert.equal(cheenaNumber(CHEENA_VARNA, "शूद्र").number, "४");
  assert.equal(cheenaNumber(CHEENA_GANA, "देव").number, "१");
  assert.equal(cheenaNumber(CHEENA_NADI, "मध्य").number, "२");
});

test("drekkana sign stays on the lagna, then the 5th and 9th signs", () => {
  assert.equal(drekkanaSignIndex(9, 1), 9);
  assert.equal(drekkanaSignIndex(9, 2), 1);
  assert.equal(drekkanaSignIndex(9, 3), 5);
  assert.equal(CHEENA_RASHI[drekkanaSignIndex(9, 3)], "कन्या");
});

function angaLines(china: ReturnType<typeof chinaFor>) {
  return {
    tithi: cheenaTithiLine({
      lunarMonth: china.lunarMonth,
      paksha: china.udayaPaksha,
      tithiNumber: china.udayaTithi,
      tithiName: china.udayaTithiName,
      end: china.tithiEnd,
      choice: china.tithiChoice,
      birthNumber: china.tithi,
      birthName: china.birthTithi,
    }),
    nakshatra: cheenaNakshatraLine({
      name: china.udayaNakshatra,
      end: china.nakshatraEnd,
      choice: china.nakChoice,
      birthName: china.birthNakshatra,
    }),
    yoga: cheenaYogaLine({
      name: china.udayaYoga,
      end: china.yogaEnd,
      choice: china.yogaChoice,
      birthName: china.birthYoga,
    }),
    karana: cheenaKaranaLine({
      name: china.udayaKarana,
      end: china.karanaEnd,
      choice: china.karanaChoice,
      birthName: china.birthKarana,
    }),
  };
}

test("approved Cheena lines keep paksha, the one choice word, and repeated locatives", () => {
  const day = chinaFor("2026-10-02", "16:22");
  const lines = angaLines(day);
  assert.equal(
    lines.tithi,
    "चान्द्रमास आश्विन कृष्ण पक्षे तिथौ ७ सप्तमी तिथि घटी ३८ पला ३२ तस्य तिथौ",
  );
  assert.equal(
    lines.nakshatra,
    "नक्षत्रे ५ मृगशिरा नक्षत्र घटी २५ पला ५० तस्य नक्षत्रे",
  );
  assert.match(lines.yoga, /परतो १८ वरीयान योगे जन्म$/);
  assert.match(lines.karana, /परतो १ बव करणे जन्म$/);
  assert.ok(day.yogaEnd.ghati <= 60);
  assert.ok(day.karanaEnd.ghati <= 60);
  assert.equal(
    cheenaLagnaLine(day),
    "लग्ने १० मकर लग्ने अंशके ४ कर्कट अंशके नवांशके ७ द्रेष्काणे ३ कन्या द्रेष्काणे होरा सूर्य",
  );
  assert.equal(
    cheenaLagnaLine(chinaFor("2026-10-02", "23:30")),
    "लग्ने ३ मिथुन लग्ने अंशके १० मकर अंशके नवांशके ४ द्रेष्काणे २ तुला द्रेष्काणे होरा सूर्य",
  );
  assert.equal(
    cheenaRashiLine(day),
    "राशौ ३ मिथुन राशौ वर्ण ४ शूद्र वर्ण योनि ४ सर्प योनि वैर १३ नकुल वैर गण १ देव गण नाडी २ मध्य नाडी",
  );
});

test("Nepali and Hindi Cheena show the numbered lines, and English stays unchanged", () => {
  for (const [date, time] of [["2026-10-02", "16:22"], ["2026-10-02", "23:30"]] as const) {
    const china = chinaFor(date, time);
    const anga = angaLines(china);
    const lines = [
      cheenaLagnaLine(china),
      anga.tithi,
      anga.nakshatra,
      anga.yoga,
      anga.karana,
      cheenaRashiLine(china),
    ];
    for (const lang of ["ne", "hi"] as const) {
      const html = renderToStaticMarkup(createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang }));
      const text = plain(html);
      for (const line of lines) assert.match(text, new RegExp(line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.match(text, /सौरमास/);
      assert.match(text, /नक्षत्र भुक्त घटी/);
      assert.match(text, /दिनमान/);
    }
    const english = renderToStaticMarkup(createElement(ChinaScroll, { china, childName: "", fatherName: "", motherName: "", lang: "en" }));
    assert.match(english, /Lagna <b>/);
    assert.match(english, /Paksha <b>/);
    assert.doesNotMatch(english, /पक्षे तिथौ/);
    assert.doesNotMatch(english, /द्रेष्काणे/);
  }
});
