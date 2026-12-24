import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { kundliText } from "@/lib/jyotish/chart";

export async function POST(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!body.id) return NextResponse.json({ error: "Missing appointment" }, { status: 400 });
  const rows = await sql<{
    birth_date: string;
    birth_time: string | null;
    birth_place: string;
    birth_latitude: number | null;
    birth_longitude: number | null;
    birth_utc_offset: number | null;
  }>(
    `select birth_date, birth_time, birth_place, birth_latitude, birth_longitude, birth_utc_offset
     from appointments where id = $1`,
    [body.id],
  );
  const row = rows[0];
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const time = row.birth_time || "12:00";
  const assumedTime = !row.birth_time;
  const text = kundliText(
    {
      date: row.birth_date,
      time,
      latitude: row.birth_latitude ?? 39.966687,
      longitude: row.birth_longitude ?? -82.734094,
      utcOffsetMinutes: row.birth_utc_offset ?? -300,
    },
    row.birth_place,
  );
  const note = assumedTime ? "Birth time was not given, so noon was used for this calculation.\n\n" : "";
  return NextResponse.json({ text: note + text });
}
