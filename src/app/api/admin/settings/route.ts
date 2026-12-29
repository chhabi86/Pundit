import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { clean, cleanMultiline } from "@/lib/validate";

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  if (body.kind === "settings") {
    const auto = Boolean(body.rashifal_auto_publish);
    const slotMinutes = Number(body.slot_minutes);
    const workStart = clean(body.work_start, 5);
    const workEnd = clean(body.work_end, 5);
    const workDays = clean(body.work_days, 20);
    if (!Number.isFinite(slotMinutes) || slotMinutes < 15 || slotMinutes > 180) {
      return NextResponse.json({ error: "Slot length must be between 15 and 180 minutes" }, { status: 400 });
    }
    await sql(
      `update app_settings
       set rashifal_auto_publish = $1, slot_minutes = $2, work_start = $3, work_end = $4, work_days = $5, updated_at = now()
       where id = 1`,
      [auto, slotMinutes, workStart, workEnd, workDays],
    );
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "profile") {
    await sql(
      `update site_profile set
        astrologer_name = $1, tagline_en = $2, tagline_ne = $3, about_en = $4, about_ne = $5,
        phone = $6, email = $7, address_en = $8, address_ne = $9, hours_en = $10, hours_ne = $11,
        is_sample = false, updated_at = now()
       where id = 1`,
      [
        clean(body.astrologer_name, 120) || "Mandav Panchang",
        clean(body.tagline_en, 240),
        clean(body.tagline_ne, 240),
        cleanMultiline(body.about_en, 6000),
        cleanMultiline(body.about_ne, 6000),
        clean(body.phone, 40),
        clean(body.email, 160),
        clean(body.address_en, 240),
        clean(body.address_ne, 240),
        clean(body.hours_en, 240),
        clean(body.hours_ne, 240),
      ],
    );
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "clear-samples") {
    await sql("delete from questions where is_sample = true");
    await sql("delete from appointments where is_sample = true");
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown settings update" }, { status: 400 });
}
