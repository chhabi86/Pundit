import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getProviderSession } from "@/lib/provider";
import { clean } from "@/lib/validate";

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as {
    listing_id?: unknown;
    prices?: unknown;
    package_price?: unknown;
    package_currency?: unknown;
    package_note?: unknown;
  };
  if (typeof body.listing_id === "string" && body.listing_id && body.listing_id !== session.listing.id) {
    return NextResponse.json({ error: "You can only edit your own page" }, { status: 403 });
  }
  const rows = Array.isArray(body.prices) ? body.prices : [];
  const allowed = new Set([
    ...session.listing.rituals.split(",").filter(Boolean).map((key) => `ritual:${key}`),
    ...(session.listing.rituals_other ? ["ritual:other"] : []),
    ...session.listing.services.split(",").filter(Boolean).map((key) => `service:${key}`),
    ...(session.listing.services_other ? ["service:other"] : []),
  ]);

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const item = row as Record<string, unknown>;
    const kind = clean(item.item_kind, 20);
    const key = clean(item.item_key, 80);
    if (!allowed.has(`${kind}:${key}`)) continue;
    await sql(
      `insert into provider_ritual_prices (listing_id, item_kind, item_key, price, currency, note, samagri_price, samagri_currency, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, now())
       on conflict (listing_id, item_kind, item_key) do update set
         price = excluded.price, currency = excluded.currency, note = excluded.note,
         samagri_price = excluded.samagri_price, samagri_currency = excluded.samagri_currency, updated_at = now()`,
      [
        session.listing.id,
        kind,
        key,
        clean(item.price, 20),
        clean(item.currency, 8) || "USD",
        clean(item.note, 160),
        clean(item.samagri_price, 20),
        clean(item.samagri_currency, 8) || "USD",
      ],
    );
  }

  await sql(
    `update directory_listings
     set samagri_price = $2, samagri_currency = $3, samagri_note = $4, updated_at = now()
     where id = $1`,
    [
      session.listing.id,
      clean(body.package_price, 20),
      clean(body.package_currency, 8) || "USD",
      clean(body.package_note, 160),
    ],
  );
  return NextResponse.json({ ok: true });
}
