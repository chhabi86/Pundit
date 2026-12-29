import assert from "node:assert/strict";
import test from "node:test";
import { nakshatraIndex, navamshaIndex, padaIndex, rashiIndex } from "../src/lib/jyotish/constants";
import { vimshottari } from "../src/lib/jyotish/dasha";
import { matchCharts, moonProfile, scoreMatch, vashyaGroup, type MoonProfile } from "../src/lib/jyotish/matching";

/** Build a Moon profile the same way matchCharts does: one longitude fixes rashi, nakshatra, and pada. */
function moonAt(longitude: number): MoonProfile {
  const sidereal = ((longitude % 360) + 360) % 360;
  const profile = {
    sidereal,
    rashi: rashiIndex(sidereal),
    degree: sidereal % 30,
    nakshatra: nakshatraIndex(sidereal),
    pada: padaIndex(sidereal) + 1,
  };
  assert.equal(profile.rashi, rashiIndex(profile.sidereal));
  assert.equal(profile.nakshatra, nakshatraIndex(profile.sidereal));
  assert.equal(profile.pada, padaIndex(profile.sidereal) + 1);
  return profile;
}

test("pada is 1 at exact nakshatra boundaries", () => {
  assert.equal(padaIndex(0) + 1, 1);
  assert.equal(padaIndex(40) + 1, 1);
  assert.equal(padaIndex(120) + 1, 1);
  assert.equal(padaIndex(39.999) + 1, 4);
  assert.equal(padaIndex(119.999) + 1, 4);
  assert.equal(nakshatraIndex(40), 3);
  assert.equal(nakshatraIndex(120), 9);
  assert.equal(nakshatraIndex(40 / 3), 1);
  assert.equal(padaIndex(40 / 3) + 1, 1);
  assert.equal(navamshaIndex(10 / 3), 1);
  const justBefore = 40 / 3 - 5e-9;
  assert.equal(nakshatraIndex(justBefore), 0);
  assert.equal(padaIndex(justBefore) + 1, 4);
  assert.equal(navamshaIndex(justBefore), 3);
});

test("dasha balance uses the snapped nakshatra at a fractional boundary", () => {
  const lon = ((40 / 3) % 360 + 360) % 360;
  const dasha = vimshottari(lon, new Date("2000-01-01T00:00:00Z"));
  assert.equal(dasha.nakshatra, "Bharani");
  assert.equal(dasha.birthLord, "shukra");
  assert.ok(dasha.balanceYears > 19.9, `balance ${dasha.balanceYears}`);
});

test("a fractional nakshatra boundary keeps nakshatra and pada together", () => {
  const boundary = moonAt(40 / 3);
  assert.equal(boundary.nakshatra, 1);
  assert.equal(boundary.pada, 1);
  const result = scoreMatch(boundary, moonAt(1));
  const nadi = result.parts.find((part) => part.key === "Nadi");
  assert.equal(nadi?.raw, 8);
  assert.notEqual(result.verdict, "mismatch");
});

test("a fractional navamsha boundary does not keep the previous lord", () => {
  assert.equal(navamshaIndex(10 / 3), 1);
  const result = scoreMatch(moonAt(10 / 3), moonAt(160.6));
  const bhakoot = result.parts.find((part) => part.key === "Bhakoota");
  assert.equal(bhakoot?.pariharEn?.includes("navamsha") ?? false, false);
});

test("nakshatra-boundary pada decides Nadi cancellation", () => {
  const samePada = scoreMatch(moonAt(40), moonAt(42));
  const samePadaNadi = samePada.parts.find((part) => part.key === "Nadi");
  assert.equal(moonAt(40).pada, 1);
  assert.equal(moonAt(42).pada, 1);
  assert.equal(samePadaNadi?.raw, 0);
  assert.equal(samePadaNadi?.score, 0);
  assert.equal(samePadaNadi?.pariharEn, null);
  assert.equal(samePada.verdict, "mismatch");

  const differentPada = scoreMatch(moonAt(120), moonAt(131));
  const differentPadaNadi = differentPada.parts.find((part) => part.key === "Nadi");
  assert.equal(moonAt(120).pada, 1);
  assert.equal(moonAt(131).pada, 4);
  assert.equal(differentPadaNadi?.raw, 0);
  assert.equal(differentPadaNadi?.score, 8);
  assert.equal(differentPadaNadi?.pariharEn, "same nakshatra, different pada");
  assert.equal(differentPada.verdict, "match_with_parihar");
});

test("vashya groups follow the printed Jyotih Sara chart", () => {
  assert.equal(vashyaGroup(4, 10), 0, "Simha is chatushpada");
  assert.equal(vashyaGroup(3, 10), 4, "Karka is keeta");
  assert.equal(vashyaGroup(7, 10), 3, "Vrishchika is sarpa");
  assert.equal(vashyaGroup(10, 10), 2, "Kumbha is jalachara");
  assert.equal(vashyaGroup(9, 10), 0, "first half of Makara is chatushpada");
  assert.equal(vashyaGroup(9, 20), 2, "second half of Makara is jalachara");
  assert.equal(vashyaGroup(8, 10), 1, "first half of Dhanu is dvipada");
  assert.equal(vashyaGroup(8, 20), 0, "second half of Dhanu is chatushpada");
});

test("a clean pair above 18 gunas matches", () => {
  // 2° is Ashwini pada 1 in Mesha. 62° is Mrigashira pada 3 in Mithuna.
  const groom = moonAt(2);
  const bride = moonAt(62);
  assert.equal(groom.nakshatra, 0);
  assert.equal(bride.rashi, 2);
  assert.equal(bride.nakshatra, 4);
  const result = scoreMatch(groom, bride);
  assert.equal(result.parts.length, 8);
  assert.equal(result.max, 36);
  assert.equal(result.total, 28.5);
  assert.equal(result.verdict, "match");
  assert.match(result.explanationEn, /The kundalis match/);
  assert.ok(result.remedyEn, "remaining tara defect still names the traditional remedy");
});

test("same nadi is a dosha unless Jyotih Sara cancels it", () => {
  // 4° is Ashwini pada 2. 71° is Ardra pada 2. Both are Adi nadi, and the rashis differ.
  const blocked = scoreMatch(moonAt(4), moonAt(71));
  const nadi = blocked.parts.find((part) => part.key === "Nadi");
  assert.equal(nadi?.raw, 0);
  assert.equal(nadi?.score, 0);
  assert.equal(nadi?.pariharEn, null);
  assert.equal(blocked.verdict, "mismatch");
  assert.match(blocked.explanationEn, /Nadi dosha/);
  assert.ok(blocked.remedyEn);
});

test("same nakshatra and different pada cancels nadi dosha", () => {
  const result = scoreMatch(moonAt(1), moonAt(8));
  const nadi = result.parts.find((part) => part.key === "Nadi");
  assert.equal(nadi?.raw, 0);
  assert.equal(nadi?.score, 8);
  assert.ok(nadi?.pariharEn);
  assert.equal(result.verdict, "match_with_parihar");
  assert.equal(result.remedyEn, null);
});

test("same rashi and different nakshatra cancels nadi and gana dosha", () => {
  // 31.5° is Krittika pada 2 in Vrishabha. 41° is Rohini pada 1 in Vrishabha.
  const groom = moonAt(31.5);
  const bride = moonAt(41);
  assert.equal(groom.rashi, 1);
  assert.equal(bride.rashi, 1);
  assert.equal(groom.nakshatra, 2);
  assert.equal(bride.nakshatra, 3);
  const result = scoreMatch(groom, bride);
  const nadi = result.parts.find((part) => part.key === "Nadi");
  const gana = result.parts.find((part) => part.key === "Gana");
  assert.equal(nadi?.raw, 0);
  assert.equal(nadi?.score, 8);
  assert.ok(nadi?.pariharEn);
  assert.equal(gana?.raw, 0);
  assert.equal(gana?.score, 6);
  assert.ok(gana?.pariharEn);
  assert.equal(result.verdict, "match_with_parihar");
});

test("mrityu shadashtaka is named and can be canceled by the same lord", () => {
  // 1° is Ashwini in Mesha. 151° is Uttara Phalguni in Kanya.
  const open = scoreMatch(moonAt(1), moonAt(151));
  const bhakoot = open.parts.find((part) => part.key === "Bhakoota");
  assert.match(bhakoot?.reasonEn ?? "", /Mrityu shadashtaka/);
  assert.equal(bhakoot?.score, 0);
  assert.equal(bhakoot?.pariharEn, null);
  assert.equal(open.verdict, "mismatch");

  // Mesha and Vrishchika share Mangal. Distance from Mesha to Vrishchika is 8.
  const canceled = scoreMatch(moonAt(5), moonAt(215));
  const canceledBhakoot = canceled.parts.find((part) => part.key === "Bhakoota");
  assert.equal(canceled.groom.rashi, 0);
  assert.equal(canceled.bride.rashi, 7);
  assert.equal(canceledBhakoot?.dosha, true);
  assert.equal(canceledBhakoot?.score, 7);
  assert.match(canceledBhakoot?.pariharEn ?? "", /same rashi lord/);
});

test("navapanchaka is auspicious when the bride is fifth from the groom", () => {
  // 16° is Bharani in Mesha. 132° is Magha in Simha, the 5th rashi from Mesha.
  const result = scoreMatch(moonAt(16), moonAt(132));
  assert.equal(result.bride.rashi, 4);
  const bhakoot = result.parts.find((part) => part.key === "Bhakoota");
  assert.equal(bhakoot?.dosha, true);
  assert.equal(bhakoot?.score, 7);
  assert.match(bhakoot?.pariharEn ?? "", /navapanchaka/);
});

test("varna uses the rashi lord when the lord varna is higher", () => {
  // 40° is Rohini in Vrishabha. 100° is Pushya in Karka.
  const result = scoreMatch(moonAt(40), moonAt(100));
  const varna = result.parts.find((part) => part.key === "Varna");
  assert.equal(varna?.raw, 0);
  assert.equal(varna?.score, 1);
  assert.match(varna?.pariharEn ?? "", /verse 360/);
  assert.equal(result.verdict, "match");
});

test("lord varna does not remove an earned varna point", () => {
  const result = scoreMatch(moonAt(5), moonAt(44));
  const varna = result.parts.find((part) => part.key === "Varna");
  assert.equal(varna?.raw, 1);
  assert.equal(varna?.score, 1);
  assert.equal(varna?.pariharEn, null);
});

test("same nakshatra and different pada scores bhakoota before a dushta distance", () => {
  // Krittika pada 1 is in Mesha at 28°. Krittika pada 2 is in Vrishabha at 31.5°.
  const groom = moonAt(28);
  const bride = moonAt(31.5);
  assert.equal(groom.nakshatra, 2);
  assert.equal(bride.nakshatra, 2);
  assert.equal(groom.pada, 1);
  assert.equal(bride.pada, 2);
  const result = scoreMatch(groom, bride);
  const bhakoot = result.parts.find((part) => part.key === "Bhakoota");
  assert.equal(bhakoot?.raw, 1);
  assert.match(bhakoot?.reasonEn ?? "", /different pada/);
});

test("navamsha-lord friendship cancels bhakoota on its own", () => {
  const result = scoreMatch(moonAt(15.5), moonAt(161));
  const bhakoot = result.parts.find((part) => part.key === "Bhakoota");
  assert.equal(bhakoot?.raw, 0);
  assert.equal(bhakoot?.score, 7);
  assert.match(bhakoot?.pariharEn ?? "", /navamsha/);
});

test("the same navamsha lord cancels bhakoota", () => {
  const result = scoreMatch(moonAt(0.5), moonAt(160.6));
  const bhakoot = result.parts.find((part) => part.key === "Bhakoota");
  assert.equal(bhakoot?.raw, 0);
  assert.equal(bhakoot?.score, 7);
  assert.equal(bhakoot?.pariharEn, "friendship of the navamsha lords");
});

test("an uncanceled partial gana defect still names the traditional remedy", () => {
  const result = scoreMatch(moonAt(27.4), moonAt(160.4));
  const gana = result.parts.find((part) => part.key === "Gana");
  assert.equal(gana?.raw, 1);
  assert.equal(gana?.pariharEn, null);
  assert.ok(result.remedyEn);
  assert.notEqual(result.verdict, "mismatch");
});

test("moon profile returns rashi, nakshatra, and pada for a zoned birth", () => {
  const kathmandu = moonProfile({ date: "1990-05-15", time: "06:30", utcOffsetMinutes: 345 });
  const utc = moonProfile({ date: "1990-05-15", time: "00:45", utcOffsetMinutes: 0 });
  assert.equal(kathmandu.rashi, utc.rashi);
  assert.equal(kathmandu.nakshatra, utc.nakshatra);
  assert.equal(kathmandu.pada, utc.pada);
  assert.equal(kathmandu.rashi, rashiIndex(kathmandu.sidereal));
  assert.equal(kathmandu.nakshatra, nakshatraIndex(kathmandu.sidereal));
  assert.equal(kathmandu.pada, padaIndex(kathmandu.sidereal) + 1);

  const matched = matchCharts(
    { date: "1990-05-15", time: "06:30", utcOffsetMinutes: 345 },
    { date: "1992-11-02", time: "21:10", utcOffsetMinutes: -300 },
  );
  assert.equal(matched.groom.pada, kathmandu.pada);
  assert.ok(matched.bride.pada >= 1 && matched.bride.pada <= 4);
  assert.ok(["match", "match_with_parihar", "mismatch"].includes(matched.verdict));
});

test("vashya and gana charts keep the printed directional scores", () => {
  const forward = scoreMatch(moonAt(5), moonAt(98));
  const reverse = scoreMatch(moonAt(98), moonAt(5));
  assert.equal(forward.groom.rashi, 0);
  assert.equal(forward.bride.rashi, 3);
  assert.equal(forward.parts.find((part) => part.key === "Vashya")?.raw, 1);
  assert.equal(reverse.parts.find((part) => part.key === "Vashya")?.raw, 1);

  // Mithuna is manava and Kumbha is jalachara. The printed chart scores 1/2 one way and 1 the other.
  const manavaJala = scoreMatch(moonAt(70), moonAt(310));
  const jalaManava = scoreMatch(moonAt(310), moonAt(70));
  assert.equal(manavaJala.groom.rashi, 2);
  assert.equal(manavaJala.bride.rashi, 10);
  assert.equal(manavaJala.parts.find((part) => part.key === "Vashya")?.raw, 0.5);
  assert.equal(jalaManava.parts.find((part) => part.key === "Vashya")?.raw, 1);

  const devaManushya = scoreMatch(moonAt(4), moonAt(20));
  const manushyaDeva = scoreMatch(moonAt(20), moonAt(4));
  assert.equal(moonAt(4).nakshatra, 0);
  assert.equal(moonAt(20).nakshatra, 1);
  assert.equal(devaManushya.parts.find((part) => part.key === "Gana")?.raw, 6);
  assert.equal(manushyaDeva.parts.find((part) => part.key === "Gana")?.raw, 5);
});

test("yoni mahavaira stays at zero unless friendship cancels it", () => {
  // 296° is Dhanishta, lion yoni. 16° is Bharani, elephant yoni.
  const open = scoreMatch(moonAt(296), moonAt(16));
  const openYoni = open.parts.find((part) => part.key === "Yoni");
  assert.equal(moonAt(296).nakshatra, 22);
  assert.equal(moonAt(16).nakshatra, 1);
  assert.equal(openYoni?.raw, 0);
  assert.equal(openYoni?.score, 0);
  assert.equal(openYoni?.pariharEn, null);
  assert.ok(open.remedyEn);

  // 152° is Uttara Phalguni, cow yoni. 176° is Chitra, tiger yoni.
  const canceled = scoreMatch(moonAt(152), moonAt(176));
  const canceledYoni = canceled.parts.find((part) => part.key === "Yoni");
  assert.equal(canceledYoni?.raw, 0);
  assert.equal(canceledYoni?.score, 4);
  assert.ok(canceledYoni?.pariharEn);
});

test("yoni score 1 is canceled by rashi-lord friendship", () => {
  // 125° is Magha. 242° is Mula.
  const result = scoreMatch(moonAt(125), moonAt(242));
  const yoni = result.parts.find((part) => part.key === "Yoni");
  assert.equal(moonAt(125).nakshatra, 9);
  assert.equal(moonAt(242).nakshatra, 18);
  assert.equal(yoni?.raw, 1);
  assert.equal(yoni?.score, 4);
  assert.ok(yoni?.pariharEn);
});
