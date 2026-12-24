import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { commissionAmount, optionalNumber } from "@/lib/money";
import { clean } from "@/lib/validate";

const STATUSES = new Set(["requested", "matched", "confirmed", "completed", "cancelled"]);

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 80);
  const status = clean(body.status, 20);
  const panditId = clean(body.pandit_id, 80);
  const meetingLink = clean(body.meeting_link, 300);
  const quotedFee = optionalNumber(body.quoted_fee);
  const commissionPercent = optionalNumber(body.commission_percent);
  if (!id || !STATUSES.has(status)) return NextResponse.json({ error: "Invalid booking update" }, { status: 400 });
  const existing = await sql<{ pandit_id: string | null }>("select pandit_id from pandit_bookings where id = $1", [id]);
  if (!existing[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (panditId) {
    const profile = await sql<{ id: string; status: string }>("select id, status from pandit_profiles where id = $1", [panditId]);
    if (!profile[0]) return NextResponse.json({ error: "Unknown pandit" }, { status: 400 });
    if (profile[0].status !== "approved" && existing[0].pandit_id !== panditId) {
      return NextResponse.json({ error: "Only an approved pandit can be assigned" }, { status: 400 });
    }
  }
  await sql(
    `update pandit_bookings
     set status=$2, pandit_id=$3, meeting_link=$4, quoted_fee=$5, commission_percent=$6, commission_amount=$7, updated_at=now()
     where id=$1`,
    [id, status, panditId || null, meetingLink || null, quotedFee, commissionPercent, commissionAmount(quotedFee, commissionPercent)],
  );
  return NextResponse.json({ ok: true });
}
