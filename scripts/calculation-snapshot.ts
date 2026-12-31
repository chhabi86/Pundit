import { birthPlaceFromId, offsetForLocalBirth } from "../src/lib/birth-place";
import { computeKundli } from "../src/lib/jyotish/chart";
import { eclipsesForMonth } from "../src/lib/jyotish/eclipse";
import { ekadashiForYear } from "../src/lib/jyotish/ekadashi";
import { monthSait } from "../src/lib/jyotish/jyotih-sara-sait";
import { monthMuhurat } from "../src/lib/jyotish/lagan";
import { festivalsForYear } from "../src/lib/jyotish/major-festivals";
import { matchCharts, type BirthMoment } from "../src/lib/jyotish/matching";
import { panchakForMonth } from "../src/lib/jyotish/panchak";
import { panchangForDay } from "../src/lib/jyotish/panchang";
import { patroDayExtras } from "../src/lib/jyotish/patro-day-details";
import {
  birthChart,
  personalChudaFail,
  personalPasniFail,
  windowInstant,
} from "../src/lib/jyotish/personal-sait";
import { computeDayRashifal, luckyColour, luckyNumber } from "../src/lib/jyotish/rashifal";
import { bsMonthLength, bsToAd } from "../src/lib/jyotish/sambat";
import { nakshatraIndex } from "../src/lib/jyotish/constants";
import { sunriseAt } from "../src/lib/jyotish/ephemeris";
import { grahaPositions } from "../src/lib/jyotish/ephemeris";
import { adMonthDays } from "../src/lib/patro-day";
import { placeById } from "../src/lib/places";

export const SNAPSHOT_VERSION = 1;

const PLACES = ["etna-oh", "np-bagmati", "au-nsw"] as const;

function round(value: number, digits: number) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([left], [right]) => left.localeCompare(right));
    return Object.fromEntries(entries.map(([key, item]) => [key, stable(item)]));
  }
  if (typeof value === "number" && !Number.isFinite(value)) return null;
  return value;
}

function dayPanel(day: string, placeId: string) {
  const place = placeById(placeId);
  const panchang = panchangForDay(day, place);
  const extras = patroDayExtras(day, place, panchang);
  const monthStart = `${day.slice(0, 7)}-01`;
  const monthEnd = `${day.slice(0, 7)}-${String(new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)), 0)).getUTCDate()).padStart(2, "0")}`;
  const panchak = panchakForMonth(monthStart, monthEnd, place).some((window) => day >= window.startDay && day <= window.endDay);
  const eclipses = eclipsesForMonth(monthStart, monthEnd, place)
    .filter((window) => day >= window.markStartDay && day <= window.markEndDay)
    .map((window) => ({ body: window.body, kind: window.kind, peakDay: window.peakDay }));
  return {
    placeId,
    day,
    timeZone: place.timeZone,
    bs: { year: panchang.bsYear, month: panchang.bsMonth, day: panchang.bsDay },
    tithiEn: panchang.tithiEn,
    nakshatraEn: panchang.nakshatraEn,
    yogaEn: panchang.yogaEn,
    karanaEn: panchang.karanaEn,
    pakshaEn: panchang.pakshaEn,
    sunrise: panchang.sunriseNpt,
    sunset: panchang.sunsetLocal,
    tithiEndsGhadi: panchang.tithiEndsGhadi,
    nakshatraEndsGhadi: panchang.nakshatraEndsGhadi,
    festivalsEn: panchang.festivalsEn,
    festivalBadgeEn: panchang.festivalBadgeEn,
    sankrantiEn: extras.sankrantiEn,
    panchak,
    eclipses,
    grahas: panchang.grahas.map((graha) => ({
      id: graha.id,
      rashiEn: graha.rashiEn,
      degree: round(graha.degree, 2),
      retrograde: graha.retrograde,
    })),
  };
}

function findDay(placeId: string, start: string, end: string, match: (badge: string, tithi: string, sankranti: string) => boolean) {
  const place = placeById(placeId);
  let cursor = start;
  while (cursor <= end) {
    const panchang = panchangForDay(cursor, place);
    const extras = patroDayExtras(cursor, place, panchang);
    if (match(panchang.festivalBadgeEn, panchang.tithiEn, extras.sankrantiEn)) return cursor;
    const next = new Date(`${cursor}T12:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    cursor = next.toISOString().slice(0, 10);
  }
  throw new Error(`No matching day for ${placeId} between ${start} and ${end}`);
}

function monthDays(placeId: string, days: string[]) {
  const place = placeById(placeId);
  return days.map((day) => {
    const panchang = panchangForDay(day, place);
    return { day, tithiEn: panchang.tithiEn, festivalBadgeEn: panchang.festivalBadgeEn };
  });
}

function muhuratRows(rows: { ad: string; start: string; end: string; grade: string; lagna: number }[]) {
  return rows.map((row) => ({ ad: row.ad, start: row.start, end: row.end, grade: row.grade, lagna: row.lagna }));
}

function kundliCase(id: string, placeId: string, date: string, time: string) {
  const birth = birthPlaceFromId(placeId, date, time);
  if (!birth) throw new Error(`Birth place missing for ${id}`);
  const chart = computeKundli({
    date,
    time,
    latitude: birth.latitude,
    longitude: birth.longitude,
    utcOffsetMinutes: birth.utcOffsetMinutes,
    place: birth.place,
  });
  return {
    id,
    input: { placeId, date, time, utcOffsetMinutes: birth.utcOffsetMinutes },
    ayanamsa: round(chart.ayanamsa, 4),
    lagnaRashi: chart.lagnaRashi.en,
    lagnaDegree: round(chart.lagnaDegree, 4),
    moonNakshatra: chart.moonNakshatra,
    moonPada: chart.moonPada,
    houseSystem: chart.houseSystem,
    dashaLord: chart.dasha.birthLord,
    dashaBalanceYears: round(chart.dasha.balanceYears, 4),
    positions: chart.positions.map((graha) => ({
      id: graha.id,
      rashi: graha.rashi,
      house: graha.house,
      degree: round(graha.degree, 4),
    })),
    china: chart.china
      ? {
          lagnaEn: chart.china.lagnaEn,
          lagnaDegreeEn: chart.china.lagnaDegreeEn,
          dayBirth: chart.china.dayBirth,
          nakshatra: chart.moonNakshatra,
        }
      : null,
  };
}

function matchCase(id: string, groom: BirthMoment, bride: BirthMoment) {
  const result = matchCharts(groom, bride);
  return {
    id,
    groom,
    bride,
    total: result.total,
    rawTotal: result.rawTotal,
    verdict: result.verdict,
    parihar: result.verdict === "match_with_parihar",
    parts: result.parts.map((part) => ({ key: part.key, score: part.score, raw: part.raw, max: part.max })),
  };
}

function birthMoment(placeId: string, date: string, time: string): BirthMoment {
  const birth = birthPlaceFromId(placeId, date, time);
  if (!birth) throw new Error(`Missing birth ${placeId} ${date}`);
  return { date, time, utcOffsetMinutes: birth.utcOffsetMinutes };
}

export function collectCalculationSnapshots() {
  const etna = placeById("etna-oh");
  const kathmandu = placeById("np-bagmati");
  const sydney = placeById("au-nsw");

  const normal = "2026-06-15";
  const sankranti = findDay("etna-oh", "2026-01-01", "2026-02-15", (_badge, _tithi, sankrantiName) => Boolean(sankrantiName));
  const ekadashi = findDay("etna-oh", "2026-06-01", "2026-06-30", (badge) => badge === "Ekadashi" || badge === "Ekad.");
  const purnima = findDay("etna-oh", "2026-06-01", "2026-07-15", (badge) => badge === "Purnima");
  const amavasya = findDay("etna-oh", "2026-06-01", "2026-07-15", (badge) => badge === "Amavasya" || badge === "Aunsi");
  const panchakWindow = panchakForMonth("2026-05-01", "2026-06-15", etna)[0];
  if (!panchakWindow) throw new Error("Expected a Panchak window");
  const eclipseDay = "2026-03-03";

  const specialDays = [
    { label: "normal", day: normal },
    { label: "sankranti", day: sankranti },
    { label: "ekadashi", day: ekadashi },
    { label: "purnima", day: purnima },
    { label: "amavasya", day: amavasya },
    { label: "panchak", day: panchakWindow.startDay },
    { label: "eclipse", day: eclipseDay },
  ];

  const bsYear = 2083;
  const bsMonth = 3;
  const bsDays = Array.from({ length: bsMonthLength(bsYear, bsMonth) }, (_, index) => bsToAd(bsYear, bsMonth, index + 1));
  const laganDay = "2026-02-15";
  const sait = monthSait(laganDay, etna);
  const pasniDay = "2027-01-15";
  const pasniSait = monthSait(pasniDay, kathmandu);
  const personalChild = {
    date: "2026-06-15",
    time: "10:00",
    placeId: "np-bagmati",
    latitude: kathmandu.latitude,
    longitude: kathmandu.longitude,
    timeZone: kathmandu.timeZone,
    sex: "boy" as const,
  };
  const personal = birthChart(personalChild);
  if (!personal) throw new Error("Personal birth chart missing");

  const rashifal = computeDayRashifal(normal, etna);
  const moon = grahaPositions(sunriseAt(etna, normal)).find((item) => item.id === "chandra");
  if (!moon) throw new Error("Moon missing");
  const moonNak = nakshatraIndex(moon.sidereal);

  return stable({
    version: SNAPSHOT_VERSION,
    rounding: { ayanamsa: 4, lagnaDegree: 4, grahaDegree: 4, panchangDegree: 2, dashaBalanceYears: 4 },
    places: PLACES.map((id) => {
      const place = placeById(id);
      return { id, timeZone: place.timeZone, latitude: place.latitude, longitude: place.longitude };
    }),
    offsets: [
      { placeId: "etna-oh", date: "2026-03-08", time: "01:30", minutes: offsetForLocalBirth("2026-03-08", "01:30", etna.timeZone) },
      { placeId: "etna-oh", date: "2026-03-08", time: "03:30", minutes: offsetForLocalBirth("2026-03-08", "03:30", etna.timeZone) },
      { placeId: "etna-oh", date: "2026-11-01", time: "01:30", minutes: offsetForLocalBirth("2026-11-01", "01:30", etna.timeZone) },
      { placeId: "etna-oh", date: "2006-03-20", time: "12:00", minutes: offsetForLocalBirth("2006-03-20", "12:00", etna.timeZone) },
      { placeId: "etna-oh", date: "2007-03-20", time: "12:00", minutes: offsetForLocalBirth("2007-03-20", "12:00", etna.timeZone) },
      { placeId: "np-bagmati", date: "1994-04-14", time: "06:30", minutes: offsetForLocalBirth("1994-04-14", "06:30", kathmandu.timeZone) },
    ],
    panchang: specialDays.flatMap((item) => PLACES.map((placeId) => ({ label: item.label, ...dayPanel(item.day, placeId) }))),
    sameDate: {
      day: normal,
      etna: dayPanel(normal, "etna-oh"),
      kathmandu: dayPanel(normal, "np-bagmati"),
    },
    months: {
      bs: { placeId: "etna-oh", year: bsYear, month: bsMonth, days: monthDays("etna-oh", bsDays) },
      ad: { placeId: "etna-oh", year: 2026, month: 6, days: monthDays("etna-oh", adMonthDays(2026, 6)) },
    },
    festivals: ["etna-oh", "np-bagmati"].map((placeId) => ({
      placeId,
      year: 2026,
      rows: festivalsForYear(placeById(placeId), "2026-01-01", "2026-12-31").map((row) => ({
        id: row.id,
        day: row.day,
        nameEn: row.nameEn,
        rule: row.rule,
      })),
    })),
    ekadashi: ["etna-oh", "np-bagmati"].map((placeId) => {
      const place = placeById(placeId);
      const start = bsToAd(2083, 1, 1);
      const end = bsToAd(2083, 12, bsMonthLength(2083, 12));
      return {
        placeId,
        bsYear: 2083,
        rows: ekadashiForYear(place, start, end).map((row) => ({
          day: row.day,
          nameEn: row.nameEn,
          kind: row.kind,
          dashamiVedha: row.dashamiVedha,
          startClock: row.startClock,
          endClock: row.endClock,
          startGhadi: row.startGhadi,
          startPala: row.startPala,
          endGhadi: row.endGhadi,
          endPala: row.endPala,
          paranaDay: row.paranaDay,
          paranaStartClock: row.paranaStartClock,
          paranaEndClock: row.paranaEndClock,
        })),
      };
    }),
    lagan: {
      placeId: "etna-oh",
      day: laganDay,
      general: {
        bibaha: muhuratRows(monthMuhurat(laganDay, etna).bibaha),
        bratabandha: muhuratRows(monthMuhurat(laganDay, etna).bratabandha),
        chuda: muhuratRows(sait.chuda),
        griha: muhuratRows(sait.griha),
      },
      pasniPlaceId: "np-bagmati",
      pasniDay,
      pasni: muhuratRows(pasniSait.pasni),
      personal: {
        birth: { date: personalChild.date, time: personalChild.time, placeId: personalChild.placeId },
        pasni: pasniSait.pasni.map((row) => ({
          ad: row.ad,
          start: row.start,
          fail: personalPasniFail(personal, personalChild.date, "boy", row.ad, windowInstant(row.ad, row.start, kathmandu.timeZone), row.lagna, row.nak),
        })),
        chuda: sait.chuda.map((row) => ({
          ad: row.ad,
          start: row.start,
          fail: personalChudaFail(
            { date: personalChild.date, time: personalChild.time, placeId: "etna-oh", latitude: etna.latitude, longitude: etna.longitude, timeZone: etna.timeZone, pregnant: false, pregnancyMonth: 0, eldest: false },
            birthChart({ date: personalChild.date, time: personalChild.time, placeId: "etna-oh", latitude: etna.latitude, longitude: etna.longitude, timeZone: etna.timeZone })!,
            row.ad,
            windowInstant(row.ad, row.start, etna.timeZone),
            row.lagna,
            row.nak,
          ),
        })),
      },
    },
    kundli: [
      kundliCase("sample-bagmati", "np-bagmati", "1994-04-14", "06:30"),
      kundliCase("lancaster-boundary", "us-pa", "2026-10-02", "16:22"),
      kundliCase("after-midnight", "etna-oh", "2026-06-15", "00:20"),
      kundliCase("dst-spring", "etna-oh", "2026-03-08", "03:30"),
      kundliCase("sydney", "au-nsw", "2026-06-15", "09:00"),
    ],
    matching: [
      matchCase("sample-pair", birthMoment("np-bagmati", "1994-04-14", "06:30"), birthMoment("etna-oh", "1996-08-02", "11:15")),
      matchCase("same-day", birthMoment("etna-oh", "2026-06-15", "08:00"), birthMoment("etna-oh", "2026-06-15", "18:30")),
      matchCase("dst-pair", birthMoment("etna-oh", "2026-03-08", "03:30"), birthMoment("np-bagmati", "1994-04-14", "06:30")),
    ],
    rashifal: {
      day: normal,
      placeId: "etna-oh",
      sources: ["generated", "edited", "written"],
      entries: rashifal.entries.map((entry, index) => ({
        rashi: entry.rashi,
        namakshar: entry.namakshar,
        luckyNumber: luckyNumber(normal, moonNak, index),
        luckyColor: luckyColour(normal, index).en,
      })),
    },
    unusedSydney: sydney.id,
  });
}
