import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { sql } from "@/lib/db";
import { slotsForDate } from "@/lib/slots";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline, contactOk, isDate, isTime } from "@/lib/validate";

const TYPES = new Set(["reading", "written", "compatibility", "other"]);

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
  const birthPlace = clean(body.birth_place, 160);
  const preferredDate = clean(body.preferred_date, 10);
  const preferredTime = clean(body.preferred_time, 5);
  const consultationType = clean(body.consultation_type, 40);
  const notes = cleanMultiline(body.notes, 2000);

  if (!name || !birthDate || !birthPlace || !preferredDate || !preferredTime || !TYPES.has(consultationType)) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });
  if (!isDate(birthDate) || !isDate(preferredDate) || !isTime(preferredTime) || (birthTime && !isTime(birthTime))) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }

  const open = await slotsForDate(preferredDate);
  if (!open.includes(preferredTime)) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "appointment")) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  await sql(
    `insert into appointments (
      id, name, email, phone, birth_date, birth_time, birth_place,
      preferred_date, preferred_time, consultation_type, notes, status
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'requested')`,
    [
      randomUUID(),
      name,
      email || null,
      phone || null,
      birthDate,
      birthTime || null,
      birthPlace,
      preferredDate,
      preferredTime,
      consultationType,
      notes || null,
    ],
  );
  await recordSubmission(ipHash, "appointment");
  return NextResponse.json({ ok: true });
}
