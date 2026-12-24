import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { CLOSINGS_EN, CLOSINGS_NE, OPENINGS_EN, OPENINGS_NE, RASHI_BANK } from "./rashifal-bank";
import { RASHIS, type RashiId } from "./rashis";

export type RashifalDay = {
  id: string;
  day: string;
  status: "draft" | "published";
  source: "generated" | "edited" | "written";
  published_at: string | null;
};

export type RashifalEntry = {
  rashi: RashiId;
  body_en: string;
  body_ne: string;
};

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(items: T[], seed: string): T {
  return items[hash(seed) % items.length];
}

export function generateRashifal(day: string): RashifalEntry[] {
  return RASHIS.map((rashi) => {
    const bank = RASHI_BANK[rashi.id];
    const bodyEn = [
      pick(OPENINGS_EN, `${day}:${rashi.id}:open:en`),
      pick(bank.en, `${day}:${rashi.id}:body:en`),
      pick(CLOSINGS_EN, `${day}:${rashi.id}:close:en`),
    ].join(" ");
    const bodyNe = [
      pick(OPENINGS_NE, `${day}:${rashi.id}:open:ne`),
      pick(bank.ne, `${day}:${rashi.id}:body:ne`),
      pick(CLOSINGS_NE, `${day}:${rashi.id}:close:ne`),
    ].join(" ");
    return { rashi: rashi.id, body_en: bodyEn, body_ne: bodyNe };
  });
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
      timezone: "Asia/Kathmandu",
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

async function fillEntries(dayId: string, day: string) {
  const present = new Set(
    (await sql<{ rashi: string }>("select rashi from rashifal_entries where day_id = $1", [dayId])).map(
      (row) => row.rashi,
    ),
  );
  for (const entry of generateRashifal(day)) {
    if (present.has(entry.rashi)) continue;
    try {
      await sql(
        "insert into rashifal_entries (id, day_id, rashi, body_en, body_ne) values ($1, $2, $3, $4, $5)",
        [randomUUID(), dayId, entry.rashi, entry.body_en, entry.body_ne],
      );
    } catch {
      // Another request may have inserted the same rashi.
    }
  }
}

export async function ensureDay(day: string): Promise<RashifalDay> {
  const existing = await sql<RashifalDay>(
    "select id, day, status, source, published_at from rashifal_days where day = $1",
    [day],
  );
  if (existing[0]) {
    await fillEntries(existing[0].id, day);
    return existing[0];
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
      "select id, day, status, source, published_at from rashifal_days where day = $1",
      [day],
    );
    if (!raced[0]) throw new Error("Could not prepare rashifal");
    await fillEntries(raced[0].id, day);
    return raced[0];
  }
  await fillEntries(id, day);
  return { id, day, status, source: "generated", published_at: publishedAt };
}

export async function ensureToday(): Promise<RashifalDay> {
  const settings = await getSettings();
  return ensureDay(todayInZone(settings.timezone));
}

export async function ensureRecentDays(count = 7): Promise<void> {
  const settings = await getSettings();
  const today = todayInZone(settings.timezone);
  const base = new Date(`${today}T12:00:00Z`);
  for (let i = 0; i < count; i += 1) {
    const date = new Date(base);
    date.setUTCDate(base.getUTCDate() - i);
    const day = date.toISOString().slice(0, 10);
    await ensureDay(day);
  }
}

export async function getDayWithEntries(day: string) {
  const days = await sql<RashifalDay>(
    "select id, day, status, source, published_at from rashifal_days where day = $1",
    [day],
  );
  const record = days[0];
  if (!record) return null;
  const entries = await sql<RashifalEntry>(
    "select rashi, body_en, body_ne from rashifal_entries where day_id = $1",
    [record.id],
  );
  const order = new Map(RASHIS.map((rashi, index) => [rashi.id, index]));
  entries.sort((a, b) => (order.get(a.rashi) ?? 99) - (order.get(b.rashi) ?? 99));
  return { day: record, entries };
}

export async function listPublishedDays(limit = 30) {
  return sql<{ day: string; source: string }>(
    "select day, source from rashifal_days where status = 'published' order by day desc limit $1",
    [limit],
  );
}

export async function listAllDays(limit = 60) {
  return sql<RashifalDay>(
    "select id, day, status, source, published_at from rashifal_days order by day desc limit $1",
    [limit],
  );
}
