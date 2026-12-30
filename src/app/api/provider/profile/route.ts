import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getProviderSession } from "@/lib/provider";
import { clean, cleanMultiline } from "@/lib/validate";

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  await sql(
    `update directory_listings set
      bio = $2, languages = $3, fee_range = $4, timings = $5, brings_samagri = $6, samagri_price = $7, samagri_currency = $8, offers_online = $9, updated_at = now()
     where id = $1`,
    [
      session.listing.id,
      cleanMultiline(body.bio, 2000) || session.listing.bio,
      clean(body.languages, 160) || session.listing.languages,
      clean(body.fee_range, 80),
      clean(body.timings, 200),
      Boolean(body.brings_samagri),
      clean(body.samagri_price, 20),
      clean(body.samagri_currency, 8) || "USD",
      body.offers_online === true || body.offers_online === "yes" || body.offers_online === "on",
    ],
  );
  return NextResponse.json({ ok: true });
}
