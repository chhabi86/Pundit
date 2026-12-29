import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { sql } from "@/lib/db";
import { commissionAmount } from "@/lib/money";
import { getPandit, listApprovedPandits, RITUALS } from "@/lib/pandits";
import { isKnownPlace } from "@/lib/places";
import { slotsForDate, slotsForPandit } from "@/lib/slots";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline, contactOk, isDate, isTime } from "@/lib/validate";

const MODES = new Set(["in_person", "virtual"]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 24);
  const ritual = clean(body.ritual, 40);
  const visitMode = clean(body.visit_mode, 20);
  const clientPlaceId = clean(body.client_place_id, 40);
  const panditId = clean(body.pandit_id, 80);
  const preferredDate = clean(body.preferred_date, 10);
  const preferredTime = clean(body.preferred_time, 5);
  const notes = cleanMultiline(body.notes, 2000);

  if (
    !name ||
    !RITUALS.includes(ritual as (typeof RITUALS)[number]) ||
    !MODES.has(visitMode) ||
    !isKnownPlace(clientPlaceId) ||
    !isDate(preferredDate) ||
    !isTime(preferredTime)
  ) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });

  const wantsMatch = !panditId || panditId === "match";
  const profile = wantsMatch ? null : await getPandit(panditId);
  const matches = await listApprovedPandits(clientPlaceId, visitMode as "in_person" | "virtual", ritual);
  if (!wantsMatch && (!profile || profile.status !== "approved" || !matches.profiles.some((row) => row.id === profile.id))) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  const open = wantsMatch ? await slotsForDate(preferredDate) : await slotsForPandit(preferredDate, panditId);
  if (!open.includes(preferredTime)) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "pandit-booking")) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const id = randomUUID();
  await sql(
    `insert into pandit_bookings (
      id, name, email, phone, ritual, visit_mode, client_place_id, pandit_id,
      preferred_date, preferred_time, notes, status, quoted_fee, commission_percent, commission_amount
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'requested',$12,$13,$14)`,
    [
      id,
      name,
      email || null,
      phone || null,
      ritual,
      visitMode,
      clientPlaceId,
      wantsMatch ? null : panditId,
      preferredDate,
      preferredTime,
      notes || null,
      profile?.fee_amount ?? null,
      profile?.commission_percent ?? null,
      commissionAmount(profile?.fee_amount ?? null, profile?.commission_percent ?? null),
    ],
  );
  await recordSubmission(ipHash, "pandit-booking");
  return NextResponse.json({
    ok: true,
    kind: "book-pandit",
    id,
    pandit: { name: profile?.name || "Mandav Panchang", address: profile?.address || "" },
    summary: {
      name,
      email: email || "",
      phone: phone || "",
      subject: ritual,
      question: notes || "",
      date: preferredDate,
      time: preferredTime,
      visit_mode: visitMode,
      pandit: profile?.name || "Mandav Panchang",
    },
  });
}
