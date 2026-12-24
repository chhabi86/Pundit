import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { clean, cleanMultiline } from "@/lib/validate";

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 40);
  const price = clean(body.price_note, 80);
  const description = cleanMultiline(body.description_en, 500);
  if (!id || !description) return NextResponse.json({ error: "Missing offer" }, { status: 400 });
  await sql(
    "update premium_offers set price_note = $2, description_en = $3, updated_at = now() where id = $1",
    [id, price, description],
  );
  return NextResponse.json({ ok: true });
}
