import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { notifyModerationPending } from "@/lib/moderation-webhook";
import { sql } from "@/lib/db";
import { getProviderSession } from "@/lib/provider";
import { clean, cleanMultiline } from "@/lib/validate";

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const listingId = clean(body.listing_id, 80);
  if (listingId && listingId !== session.listing.id) {
    return NextResponse.json({ error: "You can only edit your own page" }, { status: 403 });
  }
  const title = clean(body.title, 120);
  const description = cleanMultiline(body.description, 2000);
  const kind = body.kind === "digital" || body.kind === "service" ? body.kind : "product";
  const price = clean(body.price_amount, 20);
  const currency = clean(body.currency, 8) || "USD";
  const delivery = clean(body.delivery_time, 80);
  if (!title || !price || !delivery) return NextResponse.json({ error: "Title, price, and delivery time are required" }, { status: 400 });
  const id = clean(body.id, 80);
  if (id) {
    await sql(
      `update provider_offerings
       set title = $3, description = $4, kind = $5, price_amount = $6, currency = $7, delivery_time = $8, status = 'pending', updated_at = now()
       where id = $1 and listing_id = $2`,
      [id, session.listing.id, title, description, kind, price, currency, delivery],
    );
    try {
      after(() => notifyModerationPending("provider_offering", id));
    } catch {
      void notifyModerationPending("provider_offering", id);
    }
    return NextResponse.json({ ok: true, id });
  }
  const created = randomUUID();
  await sql(
    `insert into provider_offerings (id, listing_id, title, description, kind, price_amount, currency, delivery_time, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')`,
    [created, session.listing.id, title, description, kind, price, currency, delivery],
  );
  try {
    after(() => notifyModerationPending("provider_offering", created));
  } catch {
    void notifyModerationPending("provider_offering", created);
  }
  return NextResponse.json({ ok: true, id: created });
}

export async function DELETE(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const listingId = clean(body.listing_id, 80);
  if (listingId && listingId !== session.listing.id) {
    return NextResponse.json({ error: "You can only edit your own page" }, { status: 403 });
  }
  const id = clean(body.id, 80);
  if (!id) return NextResponse.json({ error: "Missing listing" }, { status: 400 });
  await sql("delete from provider_images where offering_id = $1 and listing_id = $2", [id, session.listing.id]);
  await sql("delete from provider_offerings where id = $1 and listing_id = $2", [id, session.listing.id]);
  return NextResponse.json({ ok: true });
}
