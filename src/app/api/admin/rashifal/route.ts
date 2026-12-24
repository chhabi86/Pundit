import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { ensureDay, generateRashifal } from "@/lib/rashifal";
import { RASHIS } from "@/lib/rashis";
import { cleanMultiline, isDate } from "@/lib/validate";

export async function POST(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const day = typeof body.day === "string" ? body.day : "";
  const action = typeof body.action === "string" ? body.action : "";
  if (!isDate(day)) return NextResponse.json({ error: "Invalid day" }, { status: 400 });

  const record = await ensureDay(day);

  if (action === "publish") {
    await sql("update rashifal_days set status = 'published', published_at = now(), updated_at = now() where id = $1", [
      record.id,
    ]);
    return NextResponse.json({ ok: true });
  }
  if (action === "unpublish") {
    await sql("update rashifal_days set status = 'draft', updated_at = now() where id = $1", [record.id]);
    return NextResponse.json({ ok: true });
  }
  if (action === "regenerate") {
    for (const entry of generateRashifal(day)) {
      await sql("update rashifal_entries set body_en = $3, body_ne = $4 where day_id = $1 and rashi = $2", [
        record.id,
        entry.rashi,
        entry.body_en,
        entry.body_ne,
      ]);
    }
    await sql("update rashifal_days set source = 'generated', updated_at = now() where id = $1", [record.id]);
    return NextResponse.json({ ok: true });
  }
  if (action === "save") {
    const entries = Array.isArray(body.entries) ? body.entries : [];
    for (const item of entries) {
      if (!item || typeof item !== "object") continue;
      const row = item as { rashi?: string; body_en?: string; body_ne?: string };
      if (!RASHIS.some((rashi) => rashi.id === row.rashi)) continue;
      const bodyEn = cleanMultiline(row.body_en, 4000);
      const bodyNe = cleanMultiline(row.body_ne, 4000);
      if (!bodyEn || !bodyNe) continue;
      await sql("update rashifal_entries set body_en = $3, body_ne = $4 where day_id = $1 and rashi = $2", [
        record.id,
        row.rashi,
        bodyEn,
        bodyNe,
      ]);
    }
    await sql("update rashifal_days set source = 'edited', updated_at = now() where id = $1", [record.id]);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
