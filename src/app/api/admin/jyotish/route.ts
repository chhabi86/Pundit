import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { optionalNumber } from "@/lib/money";
import { placeById, PLACES } from "@/lib/places";
import { clean, cleanMultiline } from "@/lib/validate";

const STATUSES = new Set(["pending", "approved", "inactive"]);

function profileFields(body: Record<string, unknown>) {
  const placeId = clean(body.place_id, 40);
  if (!PLACES.some((place) => place.id === placeId)) return null;
  const place = placeById(placeId);
  const name = clean(body.name, 120);
  const bioEn = cleanMultiline(body.bio_en, 2000);
  const bioNe = cleanMultiline(body.bio_ne, 2000) || bioEn;
  const specialties = clean(body.specialties, 200);
  const languages = clean(body.languages, 120);
  if (!name || !bioEn || !specialties || !languages) return null;
  const experience = Number(body.experience_years);
  return {
    name,
    photoUrl: clean(body.photo_url, 300) || null,
    bioEn,
    bioNe,
    specialties,
    languages,
    experience: Number.isFinite(experience) ? Math.max(0, Math.min(80, Math.round(experience))) : 0,
    place,
    address: clean(body.address, 200),
    inPerson: Boolean(body.offers_in_person),
    virtual: Boolean(body.offers_virtual),
    workDays: clean(body.work_days, 40) || "0,1,2,3,4,5",
    workStart: clean(body.work_start, 5) || "10:00",
    workEnd: clean(body.work_end, 5) || "17:00",
    fee: clean(body.fee_note, 160),
    feeAmount: optionalNumber(body.fee_amount),
    commission: optionalNumber(body.commission_percent),
    featured: Boolean(body.featured),
    email: clean(body.email, 160) || null,
    phone: clean(body.phone, 24) || null,
    status: STATUSES.has(clean(body.status, 20)) ? clean(body.status, 20) : "approved",
  };
}

export async function POST(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const fields = profileFields(body);
  if (!fields || (!fields.inPerson && !fields.virtual)) {
    return NextResponse.json({ error: "Complete the Jyotish profile" }, { status: 400 });
  }
  await sql(
    `insert into jyotish_profiles (
      id, name, photo_url, bio_en, bio_ne, specialties, languages, experience_years,
      place_id, country, city, address, offers_in_person, offers_virtual,
      work_days, work_start, work_end, fee_note, fee_amount, commission_percent, featured, status, email, phone
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
    [
      randomUUID(),
      fields.name,
      fields.photoUrl,
      fields.bioEn,
      fields.bioNe,
      fields.specialties,
      fields.languages,
      fields.experience,
      fields.place.id,
      fields.place.country,
      fields.place.city,
      fields.address,
      fields.inPerson,
      fields.virtual,
      fields.workDays,
      fields.workStart,
      fields.workEnd,
      fields.fee,
      fields.feeAmount,
      fields.commission,
      fields.featured,
      fields.status,
      fields.email,
      fields.phone,
    ],
  );
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 80);
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (body.status && !body.name) {
    const status = clean(body.status, 20);
    if (!STATUSES.has(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    await sql("update jyotish_profiles set status = $2, updated_at = now() where id = $1", [id, status]);
    return NextResponse.json({ ok: true });
  }
  const fields = profileFields(body);
  if (!fields || (!fields.inPerson && !fields.virtual)) {
    return NextResponse.json({ error: "Complete the Jyotish profile" }, { status: 400 });
  }
  await sql(
    `update jyotish_profiles set
      name = $2, photo_url = $3, bio_en = $4, bio_ne = $5, specialties = $6, languages = $7,
      experience_years = $8, place_id = $9, country = $10, city = $11, address = $12,
      offers_in_person = $13, offers_virtual = $14, work_days = $15, work_start = $16, work_end = $17,
      fee_note = $18, fee_amount = $19, commission_percent = $20, featured = $21,
      status = $22, email = $23, phone = $24, updated_at = now()
     where id = $1`,
    [
      id,
      fields.name,
      fields.photoUrl,
      fields.bioEn,
      fields.bioNe,
      fields.specialties,
      fields.languages,
      fields.experience,
      fields.place.id,
      fields.place.country,
      fields.place.city,
      fields.address,
      fields.inPerson,
      fields.virtual,
      fields.workDays,
      fields.workStart,
      fields.workEnd,
      fields.fee,
      fields.feeAmount,
      fields.commission,
      fields.featured,
      fields.status,
      fields.email,
      fields.phone,
    ],
  );
  return NextResponse.json({ ok: true });
}
