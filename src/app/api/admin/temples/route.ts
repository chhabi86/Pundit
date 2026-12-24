import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { optionalNumber } from "@/lib/money";
import { placeById, PLACES } from "@/lib/places";
import { clean, cleanMultiline, safeHttpUrl } from "@/lib/validate";

function fields(body: Record<string, unknown>) {
  const placeId = clean(body.place_id, 40);
  const name = clean(body.name, 160);
  const address = clean(body.address, 240);
  if (!name || !address || !PLACES.some((place) => place.id === placeId)) return null;
  const place = placeById(placeId);
  const latitude = optionalNumber(body.latitude);
  const longitude = optionalNumber(body.longitude);
  return {
    name,
    address,
    place,
    latitude: latitude !== null && latitude >= -90 && latitude <= 90 ? latitude : place.latitude,
    longitude: longitude !== null && longitude >= -180 && longitude <= 180 ? longitude : place.longitude,
    phone: clean(body.phone, 40) || null,
    website: safeHttpUrl(clean(body.website, 300)),
    notes: cleanMultiline(body.notes, 1000),
    featured: Boolean(body.featured),
    status: clean(body.status, 20) === "hidden" ? "hidden" : "published",
    source: clean(body.source, 40) || "manual",
    externalId: clean(body.external_id, 80) || null,
  };
}

export async function POST(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const row = fields(body);
  if (!row) return NextResponse.json({ error: "Complete the temple record" }, { status: 400 });
  await sql(
    `insert into temples (
      id, name, address, place_id, country, city, latitude, longitude, phone, website, notes, featured, source, external_id, status
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
    [
      randomUUID(), row.name, row.address, row.place.id, row.place.country, row.place.city, row.latitude, row.longitude,
      row.phone, row.website, row.notes, row.featured, row.source, row.externalId, row.status,
    ],
  );
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 80);
  const row = fields(body);
  if (!id || !row) return NextResponse.json({ error: "Complete the temple record" }, { status: 400 });
  await sql(
    `update temples set name=$2, address=$3, place_id=$4, country=$5, city=$6, latitude=$7, longitude=$8,
      phone=$9, website=$10, notes=$11, featured=$12, source=$13, external_id=$14, status=$15, updated_at=now()
     where id=$1`,
    [
      id, row.name, row.address, row.place.id, row.place.country, row.place.city, row.latitude, row.longitude,
      row.phone, row.website, row.notes, row.featured, row.source, row.externalId, row.status,
    ],
  );
  return NextResponse.json({ ok: true });
}
