import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { geocodeListing } from "@/lib/directory-listings";
import { RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import { getProviderSession } from "@/lib/provider";
import { clean, cleanMultiline } from "@/lib/validate";

function keysOf(value: unknown, allowed: readonly (readonly [string, string, string])[]) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const set = new Set(allowed.map((item) => item[0]));
  return [...new Set(raw.map((item) => String(item).trim()).filter((item) => set.has(item)))];
}

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const listingId = clean(body.listing_id, 80);
  if (listingId && listingId !== session.listing.id) {
    return NextResponse.json({ error: "You can only edit your own page" }, { status: 403 });
  }

  const fullName = clean(body.full_name, 120) || session.listing.full_name;
  const bio = cleanMultiline(body.bio, 2000) || session.listing.bio;
  const languages = clean(body.languages, 160) || session.listing.languages;
  const country = clean(body.country, 80) || session.listing.country;
  const region = clean(body.region, 80) || session.listing.region;
  const city = clean(body.city, 80) || session.listing.city;
  const address = clean(body.address, 200) || session.listing.address;
  const rituals = body.rituals === undefined ? session.listing.rituals : keysOf(body.rituals, RITUAL_OPTIONS).join(",");
  const services = body.services === undefined ? session.listing.services : keysOf(body.services, SERVICE_OPTIONS).join(",");
  const ritualsOther = body.rituals_other === undefined ? session.listing.rituals_other : clean(body.rituals_other, 160) || null;
  const servicesOther = body.services_other === undefined ? session.listing.services_other : clean(body.services_other, 160) || null;
  const locationChanged =
    country !== session.listing.country || region !== session.listing.region || city !== session.listing.city || address !== session.listing.address;

  await sql(
    `update directory_listings set
      full_name = $2, bio = $3, languages = $4, fee_range = $5, timings = $6, brings_samagri = $7, samagri_price = $8, samagri_currency = $9,
      offers_online = $10, country = $11, region = $12, city = $13, address = $14, rituals = $15, services = $16,
      rituals_other = $17, services_other = $18, updated_at = now()
     where id = $1`,
    [
      session.listing.id,
      fullName,
      bio,
      languages,
      body.fee_range === undefined ? session.listing.fee_range : clean(body.fee_range, 80),
      body.timings === undefined ? session.listing.timings : clean(body.timings, 200),
      body.brings_samagri === undefined ? Boolean((session.listing as { brings_samagri?: boolean }).brings_samagri) : Boolean(body.brings_samagri),
      body.samagri_price === undefined ? ((session.listing as { samagri_price?: string }).samagri_price ?? "") : clean(body.samagri_price, 20),
      body.samagri_currency === undefined ? ((session.listing as { samagri_currency?: string }).samagri_currency || "USD") : clean(body.samagri_currency, 8) || "USD",
      body.offers_online === undefined ? Boolean(session.listing.offers_online) : body.offers_online === true || body.offers_online === "yes" || body.offers_online === "on",
      country,
      region,
      city,
      address,
      rituals,
      services,
      ritualsOther,
      servicesOther,
    ],
  );
  if (locationChanged) await geocodeListing(session.listing.id).catch(() => null);
  return NextResponse.json({ ok: true });
}
