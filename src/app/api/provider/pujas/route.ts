import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { notifyModerationPending } from "@/lib/moderation-webhook";
import { sql } from "@/lib/db";
import { getProviderSession } from "@/lib/provider";
import { clean, cleanMultiline } from "@/lib/validate";

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.listing.kind !== "temple") return NextResponse.json({ error: "Temple only" }, { status: 400 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = clean(body.name, 120);
  const cost = clean(body.cost, 20);
  if (!name || !cost) return NextResponse.json({ error: "Puja name and cost are required" }, { status: 400 });
  const id = randomUUID();
  await sql(
    `insert into temple_pujas (id, listing_id, name, cost, currency, duration, notes, status)
     values ($1, $2, $3, $4, $5, $6, $7, 'pending')`,
    [id, session.listing.id, name, cost, clean(body.currency, 8) || "USD", clean(body.duration, 80), cleanMultiline(body.notes, 500)],
  );
  after(() => notifyModerationPending("temple_puja", id));
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.listing.kind !== "temple") return NextResponse.json({ error: "Temple only" }, { status: 400 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 80);
  if (!id) return NextResponse.json({ error: "Missing puja" }, { status: 400 });
  await sql("delete from temple_pujas where id = $1 and listing_id = $2", [id, session.listing.id]);
  return NextResponse.json({ ok: true });
}
