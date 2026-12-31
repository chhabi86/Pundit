import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { computeDayRashifal, RASHIFAL_ENGINE } from "./jyotish/rashifal";
import { addDays, localDate } from "./localtime";
import { DEFAULT_PLACE_ID, placeById, type Place } from "./places";
import type { Panchang } from "./jyotish/panchang";
import { RASHIS, type RashiId } from "./rashis";

export type RashifalDay = {
  id: string;
  day: string;
  status: "draft" | "published";
  source: "generated" | "edited" | "written";
  published_at: string | null;
  panchang_json: string | null;
  sunrise_npt: string | null;
  engine: string | null;
};

export type RashifalEntry = {
  rashi: RashiId;
  body_en: string;
  body_ne: string;
  basis_en: string | null;
  basis_ne: string | null;
  namakshar: string | null;
  influence_en: string | null;
  influence_ne: string | null;
};

export function generateRashifal(day: string, place: Place = placeById(DEFAULT_PLACE_ID)) {
  return computeDayRashifal(day, place).entries;
}

export async function getSettings() {
  const rows = await sql<{
    rashifal_auto_publish: boolean;
    slot_minutes: number;
    work_start: string;
    work_end: string;
    work_days: string;
    timezone: string;
  }>("select rashifal_auto_publish, slot_minutes, work_start, work_end, work_days, timezone from app_settings where id = 1");
  return (
    rows[0] ?? {
      rashifal_auto_publish: true,
      slot_minutes: 45,
      work_start: "10:00",
      work_end: "17:00",
      work_days: "1,2,3,4,5,6",
      timezone: "America/New_York",
    }
  );
}

export function todayInZone(timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Daily rashifal rolls over at 6:00 AM in the visitor's IANA time zone. */
export const RASHIFAL_ROLLOVER_HOUR = 6;

export function localHourInZone(timeZone: string, now = new Date()): number {
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(now)
    .find((part) => part.type === "hour")?.value;
  return Number(hour ?? "0");
}

/**
 * Active rashifal date for a location. Before 6:00 AM local time, yesterday's
 * local date is still current. At 6:00 AM and after, the local civil date is used.
 * The sunrise kundali is still calculated for that chosen date.
 */
export function rashifalDayForZone(timeZone: string, now = new Date()): string {
  const localDay = localDate(now, timeZone);
  if (localHourInZone(timeZone, now) < RASHIFAL_ROLLOVER_HOUR) return addDays(localDay, -1);
  return localDay;
}

export function currentRashifalDay(place: Place = placeById(DEFAULT_PLACE_ID), now = new Date()): string {
  return rashifalDayForZone(place.timeZone, now);
}

async function storeComputed(dayId: string, day: string, overwriteBodies: boolean) {
  const computed = computeDayRashifal(day, placeById(DEFAULT_PLACE_ID));
  await sql(
    "update rashifal_days set panchang_json = $2, sunrise_npt = $3, updated_at = now() where id = $1",
    [dayId, JSON.stringify(computed.panchang), computed.panchang.sunriseNpt],
  );
  const present = new Map(
    (
      await sql<{ rashi: string; basis_en: string | null }>(
        "select rashi, basis_en from rashifal_entries where day_id = $1",
        [dayId],
      )
    ).map((row) => [row.rashi, row.basis_en]),
  );
  for (const entry of computed.entries) {
    if (!present.has(entry.rashi)) {
      try {
        await sql(
          `insert into rashifal_entries (id, day_id, rashi, body_en, body_ne, basis_en, basis_ne, namakshar, influence_en, influence_ne)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [randomUUID(), dayId, entry.rashi, entry.body_en, entry.body_ne, entry.basis_en, entry.basis_ne, entry.namakshar, entry.influence_en, entry.influence_ne],
        );
      } catch {
        // Another request may have inserted the same rashi.
      }
      continue;
    }
    if (overwriteBodies) {
      await sql(
        `update rashifal_entries
         set body_en = $3, body_ne = $4, basis_en = $5, basis_ne = $6, namakshar = $7, influence_en = $8, influence_ne = $9
         where day_id = $1 and rashi = $2`,
        [dayId, entry.rashi, entry.body_en, entry.body_ne, entry.basis_en, entry.basis_ne, entry.namakshar, entry.influence_en, entry.influence_ne],
      );
    } else {
      await sql(
        `update rashifal_entries
         set basis_en = coalesce(basis_en, $3), basis_ne = coalesce(basis_ne, $4), namakshar = coalesce(namakshar, $5),
             influence_en = coalesce(influence_en, $6), influence_ne = coalesce(influence_ne, $7)
         where day_id = $1 and rashi = $2`,
        [dayId, entry.rashi, entry.basis_en, entry.basis_ne, entry.namakshar, entry.influence_en, entry.influence_ne],
      );
    }
  }
  await sql("update rashifal_days set engine = $2, updated_at = now() where id = $1", [dayId, RASHIFAL_ENGINE]);
}

export async function regenerateDay(day: string): Promise<void> {
  const record = await ensureDay(day);
  await storeComputed(record.id, day, true);
  await sql("update rashifal_days set source = 'generated', updated_at = now() where id = $1", [record.id]);
}

export async function ensureDay(day: string): Promise<RashifalDay> {
  const existing = await sql<RashifalDay>(
    "select id, day, status, source, published_at, panchang_json, sunrise_npt, engine from rashifal_days where day = $1",
    [day],
  );
  if (existing[0]) {
    const staleGenerated = existing[0].source === "generated" && existing[0].engine !== RASHIFAL_ENGINE && day >= "2026-12-30";
    await storeComputed(existing[0].id, day, staleGenerated);
    const refreshed = await sql<RashifalDay>(
      "select id, day, status, source, published_at, panchang_json, sunrise_npt, engine from rashifal_days where id = $1",
      [existing[0].id],
    );
    return refreshed[0] ?? existing[0];
  }

  const settings = await getSettings();
  const id = randomUUID();
  const status = settings.rashifal_auto_publish ? "published" : "draft";
  const publishedAt = status === "published" ? new Date().toISOString() : null;
  try {
    await sql(
      "insert into rashifal_days (id, day, status, source, published_at) values ($1, $2, $3, 'generated', $4)",
      [id, day, status, publishedAt],
    );
  } catch {
    const raced = await sql<RashifalDay>(
      "select id, day, status, source, published_at, panchang_json, sunrise_npt, engine from rashifal_days where day = $1",
      [day],
    );
    if (!raced[0]) throw new Error("Could not prepare rashifal");
    await storeComputed(raced[0].id, day, raced[0].source === "generated" && raced[0].engine !== RASHIFAL_ENGINE && day >= "2026-12-30");
    return raced[0];
  }
  await storeComputed(id, day, true);
  return {
    id,
    day,
    status,
    source: "generated",
    published_at: publishedAt,
    panchang_json: null,
    sunrise_npt: null,
    engine: RASHIFAL_ENGINE,
  };
}

export async function ensureToday(): Promise<RashifalDay> {
  return ensureDay(currentRashifalDay());
}

export async function ensureRecentDays(count = 7): Promise<void> {
  const today = currentRashifalDay();
  const base = new Date(`${today}T12:00:00Z`);
  for (let i = 0; i < count; i += 1) {
    const date = new Date(base);
    date.setUTCDate(base.getUTCDate() - i);
    await ensureDay(date.toISOString().slice(0, 10));
  }
}

export function parsePanchang(json: string | null): Panchang | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as Panchang;
  } catch {
    return null;
  }
}

export async function getDayWithEntries(day: string) {
  const days = await sql<RashifalDay>(
    "select id, day, status, source, published_at, panchang_json, sunrise_npt, engine from rashifal_days where day = $1",
    [day],
  );
  const record = days[0];
  if (!record) return null;
  const entries = await sql<RashifalEntry>(
    "select rashi, body_en, body_ne, basis_en, basis_ne, namakshar, influence_en, influence_ne from rashifal_entries where day_id = $1",
    [record.id],
  );
  const order = new Map(RASHIS.map((rashi, index) => [rashi.id, index]));
  entries.sort((a, b) => (order.get(a.rashi) ?? 99) - (order.get(b.rashi) ?? 99));
  return { day: record, entries, panchang: parsePanchang(record.panchang_json) };
}

export async function listPublishedDays(limit = 30) {
  return sql<{ day: string; source: string }>(
    "select day, source from rashifal_days where status = 'published' order by day desc limit $1",
    [limit],
  );
}

export async function listAllDays(limit = 60) {
  return sql<RashifalDay>(
    "select id, day, status, source, published_at, panchang_json, sunrise_npt, engine from rashifal_days order by day desc limit $1",
    [limit],
  );
}
