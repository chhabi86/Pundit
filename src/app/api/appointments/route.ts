import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { sql } from "@/lib/db";
import { getJyotish, listApprovedJyotish } from "@/lib/directory";
import { commissionAmount } from "@/lib/money";
import { birthPlaceFromId } from "@/lib/birth-place";
import { isKnownPlace, placeLabel } from "@/lib/places";
import { slotsForDate } from "@/lib/slots";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline, contactOk, isDate, isTime } from "@/lib/validate";

const TYPES = new Set(["reading", "written", "compatibility", "other"]);
const MODES = new Set(["in_person", "virtual"]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 24);
  const birthDate = clean(body.birth_date, 10);
  const birthTime = clean(body.birth_time, 5);
  const birthPlaceId = clean(body.birth_place_id, 40);
  const birthCity = clean(body.birth_city, 80);
  const fromPlace = birthPlaceFromId(birthPlaceId, birthDate, birthTime || "12:00");
  const birthPlace = clean(body.birth_place, 160) || (fromPlace ? [birthCity, placeLabel(fromPlace.place, "en")].filter(Boolean).join(", ") : "");
  const latitude = Number(body.birth_latitude);
  const longitude = Number(body.birth_longitude);
  const utcOffset = Number(body.birth_utc_offset);
  const birthLatitude = fromPlace?.latitude ?? (Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 ? latitude : 39.966687);
  const birthLongitude = fromPlace?.longitude ?? (Number.isFinite(longitude) && longitude >= -180 && longitude <= 180 ? longitude : -82.734094);
  const birthOffset = fromPlace?.utcOffsetMinutes ?? (Number.isFinite(utcOffset) && utcOffset >= -840 && utcOffset <= 840 ? Math.round(utcOffset) : -300);
  const preferredDate = clean(body.preferred_date, 10);
  const preferredTime = clean(body.preferred_time, 5);
  const consultationType = clean(body.consultation_type, 40);
  const notes = cleanMultiline(body.notes, 2000);
  const jyotishId = clean(body.jyotish_id, 80);
  const visitMode = clean(body.visit_mode, 20);
  const clientPlaceId = clean(body.client_place_id, 40);

  if (
    !name ||
    !birthDate ||
    !birthPlace ||
    !preferredDate ||
    !preferredTime ||
    !TYPES.has(consultationType) ||
    !MODES.has(visitMode) ||
    !isKnownPlace(clientPlaceId)
  ) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });
  if (!isDate(birthDate) || !isDate(preferredDate) || !isTime(preferredTime) || (birthTime && !isTime(birthTime))) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }

  const wantsMatch = !jyotishId || jyotishId === "match";
  const profile = wantsMatch ? null : await getJyotish(jyotishId);
  const matches = await listApprovedJyotish(clientPlaceId, visitMode as "in_person" | "virtual");
  if (!wantsMatch && (!profile || profile.status !== "approved" || !matches.profiles.some((row) => row.id === profile.id))) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  if (profile && visitMode === "in_person" && !profile.offers_in_person) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  if (profile && visitMode === "virtual" && !profile.offers_virtual) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }

  const open = await slotsForDate(preferredDate, wantsMatch ? undefined : jyotishId);
  if (!open.includes(preferredTime)) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "appointment")) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const id = randomUUID();
  await sql(
    `insert into appointments (
      id, name, email, phone, birth_date, birth_time, birth_place,
      birth_latitude, birth_longitude, birth_utc_offset,
      preferred_date, preferred_time, consultation_type, notes, status,
      jyotish_id, visit_mode, client_place_id, quoted_fee, commission_percent, commission_amount
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'requested',$15,$16,$17,$18,$19,$20)`,
    [
      id,
      name,
      email || null,
      phone || null,
      birthDate,
      birthTime || null,
      birthPlace,
      birthLatitude,
      birthLongitude,
      birthOffset,
      preferredDate,
      preferredTime,
      consultationType,
      notes || null,
      wantsMatch ? null : jyotishId,
      visitMode,
      clientPlaceId,
      profile?.fee_amount ?? null,
      profile?.commission_percent ?? null,
      commissionAmount(profile?.fee_amount ?? null, profile?.commission_percent ?? null),
    ],
  );
  await recordSubmission(ipHash, "appointment");
  return NextResponse.json({
    ok: true,
    kind: "book",
    id,
    jyotish: { name: profile?.name || "Mandav Panchang", address: profile?.address || "" },
    summary: {
      name,
      email: email || "",
      phone: phone || "",
      subject: consultationType,
      question: notes || "",
      date: preferredDate,
      time: preferredTime,
      visit_mode: visitMode,
      jyotish: profile?.name || "Mandav Panchang",
    },
  });
}
