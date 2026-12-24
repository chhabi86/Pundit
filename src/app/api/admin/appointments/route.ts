import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { commissionAmount, optionalNumber } from "@/lib/money";
import { clean, cleanMultiline } from "@/lib/validate";

const STATUSES = new Set(["requested", "matched", "confirmed", "completed", "cancelled"]);

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : "";
  const status = typeof body.status === "string" ? body.status : "";
  const horoscope = cleanMultiline(body.horoscope_text, 20000);
  const share = Boolean(body.horoscope_shared);
  const jyotishId = clean(body.jyotish_id, 80);
  const meetingLink = clean(body.meeting_link, 300);
  const quotedFee = optionalNumber(body.quoted_fee);
  const commissionPercent = optionalNumber(body.commission_percent);
  if (!id || !STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid appointment update" }, { status: 400 });
  }
  const existing = await sql<{ share_token: string | null; jyotish_id: string | null }>(
    "select share_token, jyotish_id from appointments where id = $1",
    [id],
  );
  if (!existing[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (jyotishId) {
    const profile = await sql<{ id: string; status: string }>("select id, status from jyotish_profiles where id = $1", [jyotishId]);
    if (!profile[0]) return NextResponse.json({ error: "Unknown Jyotish" }, { status: 400 });
    if (profile[0].status !== "approved" && existing[0].jyotish_id !== jyotishId) {
      return NextResponse.json({ error: "Only an approved Jyotish can be assigned" }, { status: 400 });
    }
  }
  const token = share ? existing[0].share_token || randomBytes(18).toString("hex") : existing[0].share_token;
  await sql(
    `update appointments
     set status = $2, horoscope_text = $3, horoscope_shared = $4, share_token = $5,
         jyotish_id = $6, meeting_link = $7, quoted_fee = $8, commission_percent = $9,
         commission_amount = $10, updated_at = now()
     where id = $1`,
    [
      id,
      status,
      horoscope || null,
      share,
      token,
      jyotishId || null,
      meetingLink || null,
      quotedFee,
      commissionPercent,
      commissionAmount(quotedFee, commissionPercent),
    ],
  );
  return NextResponse.json({ ok: true, share_token: share ? token : null });
}

export async function DELETE(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await sql("delete from appointments where id = $1", [body.id]);
  return NextResponse.json({ ok: true });
}
