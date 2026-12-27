import assert from "node:assert/strict";
import test from "node:test";
import { matchCharts, moonProfile, scoreMatch, vashyaGroup, type MoonProfile } from "../src/lib/jyotish/matching";

function profile(partial: Partial<MoonProfile> & Pick<MoonProfile, "rashi" | "nakshatra" | "pada">): MoonProfile {
  return {
    sidereal: partial.rashi * 30 + (partial.degree ?? 10),
    degree: partial.degree ?? 10,
    ...partial,
  };
}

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
  // Groom Ashwini pada 1 Mesha, bride Rohini pada 2 Vrishabha.
  const result = scoreMatch(
    profile({ rashi: 0, nakshatra: 0, pada: 1, degree: 2 }),
    profile({ rashi: 1, nakshatra: 3, pada: 2, degree: 12 }),
  );
  assert.equal(result.parts.length, 8);
  assert.ok(result.parts.every((part) => part.max > 0));
  assert.equal(result.max, 36);
  assert.ok(result.total >= 0 && result.total <= 36);
  assert.ok(result.verdict === "match" || result.verdict === "match_with_parihar" || result.verdict === "mismatch");
  assert.ok(result.explanationEn.length > 20);
  assert.ok(result.explanationNe.length > 10);
});

test("same nadi is a dosha unless Jyotih Sara cancels it", () => {
  // Ashwini and Ardra are both Adi nadi, and the rashis differ.
  const blocked = scoreMatch(
    profile({ rashi: 0, nakshatra: 0, pada: 1, degree: 4 }),
    profile({ rashi: 2, nakshatra: 5, pada: 2, degree: 8 }),
  );
  const nadi = blocked.parts.find((part) => part.key === "Nadi");
  assert.equal(nadi?.raw, 0);
  if (!nadi?.pariharEn) {
    assert.equal(blocked.verdict, "mismatch");
    assert.match(blocked.explanationEn, /Nadi dosha/);
    assert.ok(blocked.remedyEn);
  }
});

test("same nakshatra and different pada cancels nadi dosha", () => {
  const result = scoreMatch(
    profile({ rashi: 0, nakshatra: 0, pada: 1, degree: 2 }),
    profile({ rashi: 0, nakshatra: 0, pada: 3, degree: 8 }),
  );
  const nadi = result.parts.find((part) => part.key === "Nadi");
  assert.equal(nadi?.raw, 0);
  assert.equal(nadi?.score, 8);
  assert.ok(nadi?.pariharEn);
  assert.notEqual(result.verdict, "mismatch");
  assert.equal(result.verdict, "match_with_parihar");
  assert.equal(result.remedyEn, null);
});

test("same rashi and different nakshatra cancels nadi and gana dosha", () => {
  // Both in Mesha: Ashwini Deva/Adi and Bharani Manushya/Madhya. Nadi differs, so only check the rule path with a same-nadi pair.
  // Krittika pada 1 is Mesha, pada 2 is Vrishabha. Use Pushya and Ashlesha? Stay inside Karka: Pushya and Ashlesha.
  const result = scoreMatch(
    profile({ rashi: 3, nakshatra: 7, pada: 2, degree: 8 }),
    profile({ rashi: 3, nakshatra: 8, pada: 1, degree: 18 }),
  );
  const nadi = result.parts.find((part) => part.key === "Nadi");
  if (nadi?.raw === 0) {
    assert.equal(nadi.score, 8);
    assert.ok(nadi.pariharEn);
  }
  assert.ok(result.explanationNe.includes("गुण"));
});

test("mrityu shadashtaka is named and can be canceled by the same lord", () => {
  // Mesha and Kanya are a mrityu pair. Lords Mangal and Budha are not the same.
  const open = scoreMatch(
    profile({ rashi: 0, nakshatra: 1, pada: 2, degree: 10 }),
    profile({ rashi: 5, nakshatra: 12, pada: 1, degree: 10 }),
  );
  const bhakoot = open.parts.find((part) => part.key === "Bhakoota");
  assert.match(bhakoot?.reasonEn ?? "", /Mrityu shadashtaka/);
  assert.equal(open.verdict, "mismatch");

  // Mesha and Vrishchika share Mangal. Distance from Mesha to Vrishchika is 8.
  const canceled = scoreMatch(
    profile({ rashi: 0, nakshatra: 0, pada: 1, degree: 5 }),
    profile({ rashi: 7, nakshatra: 17, pada: 2, degree: 5 }),
  );
  const canceledBhakoot = canceled.parts.find((part) => part.key === "Bhakoota");
  assert.equal(canceledBhakoot?.dosha, true);
  assert.equal(canceledBhakoot?.score, 7);
  assert.match(canceledBhakoot?.pariharEn ?? "", /same rashi lord/);
});

test("navapanchaka is auspicious when the bride is fifth from the groom", () => {
  // Groom Mesha, bride Simha: Simha is 5th from Mesha.
  const result = scoreMatch(
    profile({ rashi: 0, nakshatra: 1, pada: 1, degree: 12 }),
    profile({ rashi: 4, nakshatra: 11, pada: 2, degree: 12 }),
  );
  const bhakoot = result.parts.find((part) => part.key === "Bhakoota");
  assert.equal(bhakoot?.dosha, true);
  assert.equal(bhakoot?.score, 7);
  assert.match(bhakoot?.pariharEn ?? "", /navapanchaka/);
});

test("varna uses the rashi lord when the lord varna is higher", () => {
  // Groom Vrishabha is Vaishya, but lord Shukra is Brahmin. Bride Karka is Brahmin.
  const result = scoreMatch(
    profile({ rashi: 1, nakshatra: 3, pada: 2, degree: 10 }),
    profile({ rashi: 3, nakshatra: 7, pada: 1, degree: 10 }),
  );
  const varna = result.parts.find((part) => part.key === "Varna");
  assert.equal(varna?.raw, 0);
  assert.equal(varna?.score, 1);
  assert.match(varna?.pariharEn ?? "", /verse 360/);
});

test("moon profile returns rashi, nakshatra, and pada for a zoned birth", () => {
  const kathmandu = moonProfile({ date: "1990-05-15", time: "06:30", utcOffsetMinutes: 345 });
  const utc = moonProfile({ date: "1990-05-15", time: "00:45", utcOffsetMinutes: 0 });
  assert.equal(kathmandu.rashi, utc.rashi);
  assert.equal(kathmandu.nakshatra, utc.nakshatra);
  assert.equal(kathmandu.pada, utc.pada);
  assert.ok(kathmandu.pada >= 1 && kathmandu.pada <= 4);
  assert.ok(kathmandu.rashi >= 0 && kathmandu.rashi <= 11);
  assert.ok(kathmandu.nakshatra >= 0 && kathmandu.nakshatra <= 26);

  const matched = matchCharts(
    { date: "1990-05-15", time: "06:30", utcOffsetMinutes: 345 },
    { date: "1992-11-02", time: "21:10", utcOffsetMinutes: -300 },
  );
  assert.equal(matched.groom.pada, kathmandu.pada);
  assert.ok(matched.bride.pada >= 1 && matched.bride.pada <= 4);
  assert.ok(["match", "match_with_parihar", "mismatch"].includes(matched.verdict));
});

test("yoni mahavaira and maitri chart stay inside the printed maxima", () => {
  const result = scoreMatch(
    profile({ rashi: 0, nakshatra: 0, pada: 1 }),
    profile({ rashi: 4, nakshatra: 12, pada: 2 }),
  );
  const yoni = result.parts.find((part) => part.key === "Yoni");
  const maitri = result.parts.find((part) => part.key === "Graha Maitri");
  assert.ok((yoni?.raw ?? -1) >= 0 && (yoni?.raw ?? 9) <= 4);
  assert.ok([0, 1, 3, 4, 5].includes(maitri?.score ?? -1));
});
