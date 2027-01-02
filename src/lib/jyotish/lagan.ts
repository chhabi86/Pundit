import type { Place } from "../places";
import { formatLocal, localDate, weekdayIndex } from "../localtime";
import { norm360, rashiIndex } from "./constants";
import { grahaPositions, sunriseAt } from "./ephemeris";
import { localClock, monthBlockReason as bookMonthReason, windowsForDay } from "./muhurta-bhaskar";
import { adToBs, bsMonthLength, bsToAd } from "./sambat";

export type LaganKind = "bibaha" | "bratabandha";

export type LaganDay = {
  ad: string;
  bsDay: number;
  ok: boolean;
  reasonEn: string;
  reasonNe: string;
};

function sunMoon(date: Date) {
  const positions = grahaPositions(date);
  const sun = positions.find((item) => item.id === "surya");
  const moon = positions.find((item) => item.id === "chandra");
  if (!sun || !moon) throw new Error("Missing luminaries");
  return { sun: sun.sidereal, moon: moon.sidereal };
}

function elongation(date: Date) {
  const { sun, moon } = sunMoon(date);
  return norm360(moon - sun);
}

function separation(a: number, b: number) {
  const delta = Math.abs(norm360(a - b));
  return delta > 180 ? 360 - delta : delta;
}

const newMoonCache = new Map<string, Date>();

function findNewMoon(start: Date, direction: 1 | -1) {
  const cacheKey = `${start.getTime()}:${direction}`;
  const cached = newMoonCache.get(cacheKey);
  if (cached) return cached;
  const found = findNewMoonUncached(start, direction);
  newMoonCache.set(cacheKey, found);
  return found;
}

function findNewMoonUncached(start: Date, direction: 1 | -1) {
  let cursor = start;
  for (let step = 0; step < 80; step += 1) {
    const next = new Date(cursor.getTime() + direction * 12 * 60 * 60 * 1000);
    const before = elongation(cursor);
    const after = elongation(next);
    const crossed = direction === 1 ? before > 300 && after < 60 : before < 60 && after > 300;
    if (crossed || (direction === 1 && after < before && before < 20) || (direction === -1 && after > before && before > 340)) {
      let lo = Math.min(cursor.getTime(), next.getTime());
      let hi = Math.max(cursor.getTime(), next.getTime());
      for (let i = 0; i < 28; i += 1) {
        const mid = (lo + hi) / 2;
        if (elongation(new Date(mid)) < 180) hi = mid;
        else lo = mid;
      }
      return new Date(hi);
    }
    cursor = next;
  }
  return start;
}

const sunriseCache = new Map<string, Date>();

function sunriseCached(place: Place, day: string) {
  const key = `${place.id}:${day}`;
  const cached = sunriseCache.get(key);
  if (cached) return cached;
  const rise = sunriseAt(place, day);
  sunriseCache.set(key, rise);
  return rise;
}

const lunarSpanCache = new Map<string, { start: number; end: number; adhika: boolean }>();

export function adhikaMasaSpan(place: Place, day: string) {
  const sunrise = sunriseCached(place, day);
  const span = lunarSpanCache.get(place.id);
  if (span && sunrise.getTime() >= span.start && sunrise.getTime() < span.end) {
    return { start: new Date(span.start), end: new Date(span.end), adhika: span.adhika };
  }
  const previous = findNewMoon(sunrise, -1);
  const next = findNewMoon(new Date(previous.getTime() + 36 * 60 * 60 * 1000), 1);
  const startRashi = rashiIndex(sunMoon(previous).sun);
  const endRashi = rashiIndex(sunMoon(new Date(next.getTime() - 60 * 60 * 1000)).sun);
  const adhika = startRashi === endRashi;
  lunarSpanCache.set(place.id, { start: previous.getTime(), end: next.getTime(), adhika });
  return { start: previous, end: next, adhika };
}

export function isAdhikaMasa(place: Place, day: string) {
  return adhikaMasaSpan(place, day).adhika;
}

function combustPlanet(positions: ReturnType<typeof grahaPositions>, planet: "guru" | "shukra") {
  const sun = positions.find((item) => item.id === "surya");
  const body = positions.find((item) => item.id === planet);
  if (!sun || !body) return false;
  const orb = planet === "guru" ? 11 : body.retrograde ? 7 : 7.5;
  return separation(body.sidereal, sun.sidereal) <= orb;
}

export function laganForDay(day: string, place: Place, kind: LaganKind): LaganDay {
  const bs = adToBs(day);
  const fail = (reasonEn: string, reasonNe: string): LaganDay => ({ ad: day, bsDay: bs.day, ok: false, reasonEn, reasonNe });
  const blocked = bookMonthReason(bs.month, kind);
  if (blocked) return fail(blocked.en, blocked.ne);
  const found = windowsForDay(day, place, kind, isAdhikaMasa(place, day));
  if (!found.windows.length) return fail(found.reasonEn, found.reasonNe);
  return { ad: day, bsDay: bs.day, ok: true, reasonEn: "", reasonNe: "" };
}

const monthCache = new Map<string, LaganDay[]>();

export function laganForMonth(day: string, place: Place, kind: LaganKind) {
  const bs = adToBs(day);
  const length = bsMonthLength(bs.year, bs.month);
  const cacheKey = `${place.id}:${bs.year}:${bs.month}:${kind}`;
  const cached = monthCache.get(cacheKey);
  const days = cached ?? Array.from({ length }, (_, index) => laganForDay(bsToAd(bs.year, bs.month, index + 1), place, kind));
  if (!cached) monthCache.set(cacheKey, days);
  const selected = days.find((item) => item.ad === day) ?? laganForDay(day, place, kind);
  const open = days.filter((item) => item.ok);
  const reasons = [...new Set(days.filter((item) => !item.ok).map((item) => item.reasonEn))];
  return { selected, days: open, reasonsEn: reasons, reasonsNe: [...new Set(days.filter((item) => !item.ok).map((item) => item.reasonNe))] };
}

export type MuhuratGrade = "shubham" | "madhyam" | "kanishtham";

const GRADE_RANK: Record<MuhuratGrade, number> = { shubham: 3, madhyam: 2, kanishtham: 1 };

function clockMinutes(clock: string) {
  const [hour, minute] = clock.split(":").map(Number);
  return hour * 60 + minute;
}

function practicalHour(row: MuhuratRow) {
  const start = clockMinutes(row.start);
  if (start >= 6 * 60 && start < 18 * 60) return 2;
  if (start >= 5 * 60 && start < 6 * 60) return 1;
  return 0;
}

function windowMinutes(row: MuhuratRow) {
  const start = Date.parse(row.startAt);
  const end = Date.parse(row.endAt);
  if (Number.isFinite(start) && Number.isFinite(end) && end > start) return (end - start) / 60000;
  const startClock = clockMinutes(row.start);
  const endClock = clockMinutes(row.end);
  return endClock >= startClock ? endClock - startClock : endClock + 24 * 60 - startClock;
}

function betterWindow(candidate: MuhuratRow, current: MuhuratRow) {
  const grade = GRADE_RANK[candidate.grade] - GRADE_RANK[current.grade];
  if (grade !== 0) return grade > 0;
  const hour = practicalHour(candidate) - practicalHour(current);
  if (hour !== 0) return hour > 0;
  const length = windowMinutes(candidate) - windowMinutes(current);
  if (length !== 0) return length > 0;
  return candidate.start < current.start;
}

export function bestMuhuratPerDay(rows: MuhuratRow[]) {
  const best = new Map<string, MuhuratRow>();
  for (const row of rows) {
    const current = best.get(row.ad);
    if (!current || betterWindow(row, current)) best.set(row.ad, row);
  }
  return rows.filter((row) => best.get(row.ad) === row);
}

export type MuhuratRow = {
  ad: string;
  bsMonth: number;
  bsDay: number;
  gregorian: string;
  vara: number;
  lagna: number;
  grade: MuhuratGrade;
  start: string;
  end: string;
  startAt: string;
  endAt: string;
  tithi: number;
  paksha: "shukla" | "krishna";
  nak: number;
};

export type CombustionEvent = {
  planet: "guru" | "shukra";
  kind: "asta" | "udaya";
  ad: string;
  bsMonth: number;
  bsDay: number;
  time: string;
};

const yearCache = new Map<string, YearMuhurat>();
const monthMuhuratCache = new Map<string, MonthMuhurat>();

export type YearMuhurat = {
  bsYear: number;
  guru: CombustionEvent[];
  shukra: CombustionEvent[];
  bibaha: MuhuratRow[];
  bratabandha: MuhuratRow[];
  selectedBibaha: LaganDay;
  selectedBratabandha: LaganDay;
  adhika: boolean;
};

export type MonthMuhurat = {
  bsYear: number;
  bsMonth: number;
  guru: CombustionEvent[];
  shukra: CombustionEvent[];
  bibaha: MuhuratRow[];
  bratabandha: MuhuratRow[];
  bibahaEmptyEn: string;
  bibahaEmptyNe: string;
  bratabandhaEmptyEn: string;
  bratabandhaEmptyNe: string;
  selectedBibaha: LaganDay;
  selectedBratabandha: LaganDay;
  adhika: boolean;
};

function combustAt(date: Date, planet: "guru" | "shukra") {
  const positions = grahaPositions(date, false);
  const sun = positions.find((item) => item.id === "surya");
  const body = positions.find((item) => item.id === planet);
  if (!sun || !body) return false;
  const orb = planet === "guru" ? 11 : body.retrograde ? 7 : 7.5;
  return separation(body.sidereal, sun.sidereal) <= orb;
}

function combustionPair(place: Place, start: Date, end: Date) {
  const guru: CombustionEvent[] = [];
  const shukra: CombustionEvent[] = [];
  const previous = { guru: combustAt(start, "guru"), shukra: combustAt(start, "shukra") };
  for (let time = start.getTime() + 6 * 60 * 60 * 1000; time <= end.getTime(); time += 6 * 60 * 60 * 1000) {
    const positions = grahaPositions(new Date(time), false);
    for (const planet of ["guru", "shukra"] as const) {
      const current = combustPlanet(positions, planet);
      if (current === previous[planet]) continue;
      let lo = time - 6 * 60 * 60 * 1000;
      let hi = time;
      for (let i = 0; i < 20; i += 1) {
        const mid = (lo + hi) / 2;
        if (combustAt(new Date(mid), planet) === previous[planet]) lo = mid;
        else hi = mid;
      }
      const when = new Date(hi);
      const ad = localDate(when, place.timeZone);
      const bs = adToBs(ad);
      const clock = formatLocal(when, place.timeZone).split(",").pop()?.trim() ?? "";
      (planet === "guru" ? guru : shukra).push({
        planet,
        kind: current ? "asta" : "udaya",
        ad,
        bsMonth: bs.month,
        bsDay: bs.day,
        time: clock,
      });
      previous[planet] = current;
    }
  }
  return { guru, shukra };
}

function rowsFor(day: string, place: Place, kind: LaganKind): MuhuratRow[] {
  const bs = adToBs(day);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(day.slice(5, 7)) - 1];
  return windowsForDay(day, place, kind, isAdhikaMasa(place, day)).windows.map((window) => ({
    ad: day,
    bsMonth: bs.month,
    bsDay: bs.day,
    gregorian: `${month} ${Number(day.slice(8))}`,
    vara: weekdayIndex(day),
    lagna: window.lagna,
    grade: window.grade,
    start: localClock(window.start, place.timeZone),
    end: localClock(window.end, place.timeZone),
    startAt: window.start.toISOString(),
    endAt: window.end.toISOString(),
    tithi: window.tithi,
    paksha: window.paksha,
    nak: window.nak,
  }));
}

function emptyMonthReason(days: LaganDay[], kind: LaganKind, day: string) {
  const blocked = bookMonthReason(adToBs(day).month, kind);
  if (blocked) return blocked;
  const counts = new Map<string, { count: number; ne: string }>();
  for (const item of days.filter((entry) => !entry.ok)) {
    const current = counts.get(item.reasonEn) ?? { count: 0, ne: item.reasonNe };
    current.count += 1;
    counts.set(item.reasonEn, current);
  }
  const top = [...counts.entries()].sort((a, b) => b[1].count - a[1].count)[0];
  if (!top) return { en: "No shuddha lagna window this month.", ne: "यस महिना शुद्ध लग्न छैन।" };
  return {
    en: `No lagan this month. Largest blocker: ${top[0]} (${top[1].count} days).`,
    ne: `यस महिना लगन छैन। मुख्य बाधा: ${top[1].ne} (${top[1].count} दिन)।`,
  };
}

function adMonthDays(day: string) {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prefix = day.slice(0, 7);
  return Array.from({ length }, (_, index) => `${prefix}-${String(index + 1).padStart(2, "0")}`).filter((cursor) => {
    try {
      adToBs(cursor);
      return true;
    } catch {
      return false;
    }
  });
}

export function monthMuhurat(day: string, place: Place, calendar: "bs" | "ad" = "bs"): MonthMuhurat {
  const bs = adToBs(day);
  const key = `${place.id}:${calendar}:${calendar === "ad" ? day.slice(0, 7) : `${bs.year}:${bs.month}`}`;
  const cached = monthMuhuratCache.get(key);
  const selectedBibaha = laganForDay(day, place, "bibaha");
  const selectedBratabandha = laganForDay(day, place, "bratabandha");
  if (cached) return { ...cached, selectedBibaha, selectedBratabandha };

  const adDays = calendar === "ad" ? adMonthDays(day) : null;
  const length = adDays ? adDays.length : bsMonthLength(bs.year, bs.month);
  const first = adDays ? adDays[0] : bsToAd(bs.year, bs.month, 1);
  const last = adDays ? adDays[adDays.length - 1] : bsToAd(bs.year, bs.month, length);
  const bibahaDays: LaganDay[] = [];
  const bratabandhaDays: LaganDay[] = [];
  const bibaha: MuhuratRow[] = [];
  const bratabandha: MuhuratRow[] = [];
  let adhika = false;
  for (let index = 0; index < length; index += 1) {
    const cursor = adDays ? adDays[index] : bsToAd(bs.year, bs.month, index + 1);
    if (isAdhikaMasa(place, cursor)) adhika = true;
    const bibahaDay = laganForDay(cursor, place, "bibaha");
    const brataDay = laganForDay(cursor, place, "bratabandha");
    bibahaDays.push(bibahaDay);
    bratabandhaDays.push(brataDay);
    if (bibahaDay.ok) bibaha.push(...rowsFor(cursor, place, "bibaha"));
    if (brataDay.ok) bratabandha.push(...rowsFor(cursor, place, "bratabandha"));
  }
  const combustion = combustionPair(place, sunriseCached(place, first), sunriseCached(place, addDaysSafe(last)));
  const bibahaEmpty = bibaha.length ? { en: "", ne: "" } : emptyMonthReason(bibahaDays, "bibaha", first);
  const bratabandhaEmpty = bratabandha.length ? { en: "", ne: "" } : emptyMonthReason(bratabandhaDays, "bratabandha", first);
  const result: MonthMuhurat = {
    bsYear: bs.year,
    bsMonth: bs.month,
    guru: combustion.guru,
    shukra: combustion.shukra,
    bibaha,
    bratabandha,
    bibahaEmptyEn: bibahaEmpty.en,
    bibahaEmptyNe: bibahaEmpty.ne,
    bratabandhaEmptyEn: bratabandhaEmpty.en,
    bratabandhaEmptyNe: bratabandhaEmpty.ne,
    selectedBibaha,
    selectedBratabandha,
    adhika,
  };
  monthMuhuratCache.set(key, result);
  return result;
}

export function yearMuhurat(day: string, place: Place): YearMuhurat {
  const bs = adToBs(day);
  const key = `${place.id}:${bs.year}`;
  const cached = yearCache.get(key);
  const selectedBibaha = laganForDay(day, place, "bibaha");
  const selectedBratabandha = laganForDay(day, place, "bratabandha");
  if (cached) return { ...cached, selectedBibaha, selectedBratabandha };

  const first = bsToAd(bs.year, 1, 1);
  const last = bsToAd(bs.year, 12, bsMonthLength(bs.year, 12));
  const start = sunriseCached(place, first);
  const end = sunriseCached(place, last);
  const bibaha: MuhuratRow[] = [];
  const bratabandha: MuhuratRow[] = [];
  let adhika = false;
  for (let cursor = first; cursor <= last; cursor = addDaysSafe(cursor)) {
    if (cursor === first || cursor.endsWith("-01") || cursor.endsWith("-15")) {
      if (isAdhikaMasa(place, cursor)) adhika = true;
    }
    const bibahaDay = laganForDay(cursor, place, "bibaha");
    const brataDay = laganForDay(cursor, place, "bratabandha");
    if (bibahaDay.ok) bibaha.push(...rowsFor(cursor, place, "bibaha"));
    if (brataDay.ok) bratabandha.push(...rowsFor(cursor, place, "bratabandha"));
  }
  const combustion = combustionPair(place, start, end);
  const result: YearMuhurat = {
    bsYear: bs.year,
    guru: combustion.guru,
    shukra: combustion.shukra,
    bibaha,
    bratabandha,
    selectedBibaha,
    selectedBratabandha,
    adhika,
  };
  yearCache.set(key, result);
  return result;
}

function addDaysSafe(day: string) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function monthBlockReason(day: string, kind: LaganKind) {
  return bookMonthReason(adToBs(day).month, kind);
}
