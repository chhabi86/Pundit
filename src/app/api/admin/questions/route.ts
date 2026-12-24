import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { cleanMultiline } from "@/lib/validate";

const STATUSES = new Set(["new", "answered", "closed"]);

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : "";
  const status = typeof body.status === "string" ? body.status : "";
  const answer = cleanMultiline(body.answer, 8000);
  if (!id || !STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid question update" }, { status: 400 });
  }
  await sql(
    `update questions
     set status = $2, answer = $3, answered_at = case when $2 = 'answered' then now() else answered_at end
     where id = $1`,
    [id, status, answer || null],
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await sql("delete from questions where id = $1", [body.id]);
  return NextResponse.json({ ok: true });
}
