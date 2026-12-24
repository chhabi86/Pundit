import { sql } from "./db";
import { getJyotish } from "./directory";
import { getPandit } from "./pandits";
import { getSettings } from "./rashifal";

function toMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export async function slotsForDate(date: string, jyotishId?: string): Promise<string[]> {
  const settings = await getSettings();
  const profile = jyotishId ? await getJyotish(jyotishId) : null;
  if (jyotishId && (!profile || profile.status !== "approved")) return [];
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const workDays = (profile?.work_days ?? settings.work_days).split(",").map((d) => Number(d.trim()));
  if (!workDays.includes(weekday)) return [];

  const start = toMinutes(profile?.work_start ?? settings.work_start);
  const end = toMinutes(profile?.work_end ?? settings.work_end);
  const step = settings.slot_minutes;
  const all: string[] = [];
  for (let t = start; t + step <= end; t += step) all.push(fromMinutes(t));

  const taken = jyotishId
    ? await sql<{ preferred_time: string }>(
        `select preferred_time from appointments
         where preferred_date = $1 and jyotish_id = $2 and status in ('requested', 'matched', 'confirmed')`,
        [date, jyotishId],
      )
    : await sql<{ preferred_time: string }>(
        `select preferred_time from appointments
         where preferred_date = $1 and status in ('requested', 'matched', 'confirmed')`,
        [date],
      );
  const busy = new Set(taken.map((row) => row.preferred_time.slice(0, 5)));
  return all.filter((slot) => !busy.has(slot));
}

export async function slotsForPandit(date: string, panditId: string): Promise<string[]> {
  const settings = await getSettings();
  const profile = await getPandit(panditId);
  if (!profile || profile.status !== "approved") return [];
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const workDays = profile.work_days.split(",").map((d) => Number(d.trim()));
  if (!workDays.includes(weekday)) return [];

  const start = toMinutes(profile.work_start);
  const end = toMinutes(profile.work_end);
  const step = settings.slot_minutes;
  const all: string[] = [];
  for (let t = start; t + step <= end; t += step) all.push(fromMinutes(t));

  const taken = await sql<{ preferred_time: string }>(
    `select preferred_time from pandit_bookings
     where preferred_date = $1 and pandit_id = $2 and status in ('requested', 'matched', 'confirmed')`,
    [date, panditId],
  );
  const busy = new Set(taken.map((row) => row.preferred_time.slice(0, 5)));
  return all.filter((slot) => !busy.has(slot));
}
