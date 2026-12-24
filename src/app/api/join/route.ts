import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { sql } from "@/lib/db";
import { placeById, PLACES } from "@/lib/places";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline, contactOk } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 24);
  const bio = cleanMultiline(body.bio_en, 2000);
  const specialties = clean(body.specialties, 200);
  const languages = clean(body.languages, 120);
  const experience = Number(body.experience_years);
  const placeId = clean(body.place_id, 40);
  const address = clean(body.address, 200);
  const inPerson = body.offers_in_person === "yes" || body.offers_in_person === true;
  const virtual = body.offers_virtual === "yes" || body.offers_virtual === true;

  if (!name || !bio || !specialties || !languages || !PLACES.some((place) => place.id === placeId) || (!inPerson && !virtual)) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "join")) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const place = placeById(placeId);
  await sql(
    `insert into jyotish_profiles (
      id, name, bio_en, bio_ne, specialties, languages, experience_years,
      place_id, country, city, address, offers_in_person, offers_virtual, fee_note,
      status, email, phone
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending',$15,$16)`,
    [
      randomUUID(),
      name,
      bio,
      bio,
      specialties,
      languages,
      Number.isFinite(experience) ? Math.max(0, Math.min(80, Math.round(experience))) : 0,
      place.id,
      place.country,
      place.city,
      address,
      inPerson,
      virtual,
      "",
      email || null,
      phone || null,
    ],
  );
  await recordSubmission(ipHash, "join");
  return NextResponse.json({ ok: true });
}
