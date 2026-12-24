import { sql } from "./db";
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

export async function slotsForDate(date: string): Promise<string[]> {
  const settings = await getSettings();
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const workDays = settings.work_days.split(",").map((d) => Number(d.trim()));
  if (!workDays.includes(weekday)) return [];

  const start = toMinutes(settings.work_start);
  const end = toMinutes(settings.work_end);
  const step = settings.slot_minutes;
  const all: string[] = [];
  for (let t = start; t + step <= end; t += step) all.push(fromMinutes(t));

  const taken = await sql<{ preferred_time: string }>(
    `select preferred_time from appointments
     where preferred_date = $1 and status in ('requested', 'confirmed')`,
    [date],
  );
  const busy = new Set(taken.map((row) => row.preferred_time.slice(0, 5)));
  return all.filter((slot) => !busy.has(slot));
}
