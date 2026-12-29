import assert from "node:assert/strict";
import test from "node:test";
import { festivalTiming } from "../src/lib/jyotish/festival-timings";
import { festivalsForYear } from "../src/lib/jyotish/major-festivals";
import { sunriseAt, sunMoonSidereal } from "../src/lib/jyotish/ephemeris";
import { norm360 } from "../src/lib/jyotish/constants";
import { localToUtc } from "../src/lib/localtime";
import { placeById } from "../src/lib/places";

function tithiIndex(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function findEnd(start: Date, same: (date: Date) => boolean) {
  const step = 20 * 60 * 1000;
  const limit = start.getTime() + 3 * 24 * 60 * 60 * 1000;
  let lo = start.getTime();
  let hi = lo + step;
  while (hi < limit && same(new Date(hi))) {
    lo = hi;
    hi += step;
  }
  if (hi > limit) hi = limit;
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (same(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function tithiSpan(sunrise: Date, tithi: number) {
  const start = tithiIndex(sunrise) === tithi ? sunrise : findEnd(sunrise, (date) => tithiIndex(date) !== tithi);
  const end = findEnd(start, (date) => tithiIndex(date) === tithi);
  return { start, end };
}

function windowBounds(text: string, day: string, timeZone: string, sunrise: Date) {
  const match = text.match(/(\d{1,2}:\d{2} [AP]M)(?:, (\d{4}-\d{2}-\d{2}))? – (\d{1,2}:\d{2} [AP]M)(?:, (\d{4}-\d{2}-\d{2}))?/);
  if (!match) return null;
  const toClock = (value: string) => {
    const [time, period] = value.split(" ");
    const [hourText, minute] = time.split(":");
    let hour = Number(hourText) % 12;
    if (period === "PM") hour += 12;
    return `${String(hour).padStart(2, "0")}:${minute}`;
  };
  const startDay = match[2] ?? day;
  let endDay = match[4] ?? startDay;
  const start = localToUtc(startDay, toClock(match[1]), timeZone);
  let end = localToUtc(endDay, toClock(match[3]), timeZone);
  if (end.getTime() <= start.getTime()) {
    const next = new Date(`${startDay}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    endDay = next.toISOString().slice(0, 10);
    end = localToUtc(endDay, toClock(match[3]), timeZone);
  }
  if (!match[2] && start.getTime() < sunrise.getTime() - 2 * 60 * 60 * 1000) {
    const next = new Date(`${startDay}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    const nextDay = next.toISOString().slice(0, 10);
    return {
      start: localToUtc(nextDay, toClock(match[1]), timeZone),
      end: localToUtc(nextDay, toClock(match[3]), timeZone),
    };
  }
  return { start, end };
}

function festival(placeId: string, id: string) {
  const place = placeById(placeId);
  const row = festivalsForYear(place, "2026-01-01", "2026-12-31").find((item) => item.id === id);
  assert.ok(row, `${placeId} missing ${id}`);
  return { place, row };
}

test("festival panchang lines include ghadi, pala, and a local clock", () => {
  const { place, row } = festival("np-bagmati", "dashami");
  const english = festivalTiming(place, row, "en");
  const nepali = festivalTiming(place, row, "ne");
  assert.match(english.sunrise, /^Sunrise \d{1,2}:\d{2} (AM|PM)$/);
  assert.match(english.tithi, /Dashami until \d+ ghadi \d{2} pala/);
  assert.match(english.nakshatra, /until \d+ ghadi \d{2} pala/);
  assert.match(nepali.tithi, /घटी/);
  assert.match(nepali.tithi, /पला/);
  assert.match(nepali.nakshatra, /[०-९]+ घटी/);
  assert.doesNotMatch(english.tithi, /[०-९]|२०८|Baisakh|Kartik 2083/);
});

test("major festival sait windows shift between Bagmati and Ohio", () => {
  for (const id of ["dashami", "laxmi", "bhai", "chhath"]) {
    const home = festival("np-bagmati", id);
    const away = festival("etna-oh", id);
    const homeTiming = festivalTiming(home.place, home.row, "en");
    const awayTiming = festivalTiming(away.place, away.row, "en");
    assert.ok(homeTiming.windows.length > 0, `${id} has no Bagmati window`);
    assert.ok(awayTiming.windows.length > 0, `${id} has no Ohio window`);
    assert.notEqual(homeTiming.sait || homeTiming.windows[0], awayTiming.sait || awayTiming.windows[0]);
  }
  const dashami = festivalTiming(festival("np-bagmati", "dashami").place, festival("np-bagmati", "dashami").row, "en");
  assert.ok(dashami.windows.some((window) => /Tika window|Abhijit|Vijay|Aparahna/.test(window)));
  assert.match(dashami.note, /Chandra vaas/);
  const laxmi = festivalTiming(festival("np-bagmati", "laxmi").place, festival("np-bagmati", "laxmi").row, "ne");
  assert.ok(laxmi.windows.some((window) => window.includes("प्रदोष")));
  assert.ok(laxmi.windows.some((window) => window.includes("वृषभ")));
  const chhath = festivalTiming(festival("np-bagmati", "chhath").place, festival("np-bagmati", "chhath").row, "en");
  assert.ok(chhath.windows.some((window) => window.startsWith("Sandhya Arghya")));
  assert.ok(chhath.windows.some((window) => window.startsWith("Usha Arghya")));
});

test("Ram Navami does not publish a noon window after Navami ends", () => {
  const { place, row } = festival("np-bagmati", "ram-navami");
  assert.equal(row.day, "2026-03-27");
  const timing = festivalTiming(place, row, "en");
  assert.match(timing.tithi, /10:22 AM/);
  assert.equal(timing.windows.some((window) => window.startsWith("Madhyahna")), false);
  assert.match(timing.note, /Navami ends before Madhyahna/);
});

test("a skipped festival tithi still has a same-day span", () => {
  const place = placeById("np-bagmati");
  const rows = festivalsForYear(place, "2026-01-01", "2026-12-31");
  const dashami = rows.find((row) => row.id === "dashami");
  assert.ok(dashami);
  const timing = festivalTiming(place, dashami!, "en");
  assert.ok(timing.windows.length > 0);
});

test("generic observance notes are not labeled as sait", () => {
  const { place, row } = festival("np-bagmati", "fulpati");
  const timing = festivalTiming(place, row, "en");
  assert.equal(timing.sait, "");
  assert.match(timing.note, /Udaya tithi/);
});

test("puja windows stay inside the festival tithi for Bagmati and Ohio", () => {
  const required: Record<string, number> = {
    janai: 14,
    holi: 14,
    ghatasthapana: 0,
    teej: 2,
    laxmi: 29,
    shivaratri: 28,
    "janmashtami-smarta": 22,
  };
  for (const placeId of ["np-bagmati", "etna-oh"]) {
    const place = placeById(placeId);
    for (const year of [2026, 2027, 2028]) {
      const rows = festivalsForYear(place, `${year}-01-01`, `${year}-12-31`);
      for (const [id, tithi] of Object.entries(required)) {
        const row = rows.find((item) => item.id === id);
        assert.ok(row, `${placeId} ${year} missing ${id}`);
        const timing = festivalTiming(place, row!, "en");
        const nepali = festivalTiming(place, row!, "ne");
        if (!timing.windows.length) {
          assert.match(timing.note, /no window is shown|does not cover/);
          assert.match(nepali.note, /साइत देखाइएको छैन/);
        }
        const sunrise = sunriseAt(place, row!.day);
        const span = tithiSpan(sunrise, tithi);
        for (const window of timing.windows) {
          const bounds = windowBounds(window, row!.day, place.timeZone, sunrise);
          if (!bounds) continue;
          const middle = new Date((bounds.start.getTime() + bounds.end.getTime()) / 2);
          assert.equal(tithiIndex(middle), tithi, `${placeId} ${year} ${id} is outside tithi: ${window}`);
          assert.ok(bounds.start.getTime() >= span.start.getTime() - 60_000, `${placeId} ${year} ${id} starts before tithi: ${window}`);
          assert.ok(bounds.end.getTime() <= span.end.getTime() + 60_000, `${placeId} ${year} ${id} ends after tithi: ${window}`);
        }
      }
    }
  }

  const bagmati = placeById("np-bagmati");
  const ohio = placeById("etna-oh");
  const janai = festivalsForYear(bagmati, "2026-01-01", "2026-12-31").find((row) => row.id === "janai")!;
  assert.equal(janai.day, "2026-08-28");
  assert.match(festivalTiming(bagmati, janai, "en").windows[0], /10:03 AM$/);
  const holi = festivalsForYear(bagmati, "2026-01-01", "2026-12-31").find((row) => row.id === "holi")!;
  assert.equal(holi.day, "2026-03-03");
  assert.equal(festivalTiming(bagmati, holi, "en").windows.length, 0);
  const ghat = festivalsForYear(ohio, "2026-01-01", "2026-12-31").find((row) => row.id === "ghatasthapana")!;
  assert.equal(festivalTiming(ohio, ghat, "en").windows.length, 0);
  const teej = festivalsForYear(bagmati, "2026-01-01", "2026-12-31").find((row) => row.id === "teej")!;
  assert.match(festivalTiming(bagmati, teej, "en").windows.join(" "), /7:22 AM/);
  assert.equal(festivalTiming(bagmati, teej, "en").windows.some((window) => window.startsWith("Pradosh")), false);
  const laxmi = festivalsForYear(bagmati, "2027-01-01", "2027-12-31").find((row) => row.id === "laxmi")!;
  assert.match(festivalTiming(bagmati, laxmi, "en").windows.join(" "), /7:21 PM/);
  const ohioHoli = festivalsForYear(ohio, "2028-01-01", "2028-12-31").find((row) => row.id === "holi")!;
  assert.match(festivalTiming(ohio, ohioHoli, "en").windows.join(" "), /8:05 PM/);
});

test("sankranti festivals show ingress time and Punya Kaal", () => {
  const { place, row } = festival("np-bagmati", "baisakh");
  const timing = festivalTiming(place, row, "en");
  assert.match(timing.sankranti, /^Sankranti /);
  assert.match(timing.punya, /^Punya Kaal /);
  const nepali = festivalTiming(place, row, "ne");
  assert.match(nepali.punya, /पुण्यकाल/);
});
