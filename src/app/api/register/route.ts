import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { notifyModerationPending } from "@/lib/moderation-webhook";
import { apiError, langFrom } from "@/lib/api-messages";
import { parseListing, type ListingKind } from "@/lib/directory-listings";
import { sql } from "@/lib/db";
import { geocodeListing } from "@/lib/directory-listings";
import { queueRegistrationReceived } from "@/lib/registration-mail";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ ok: true });
  const kind: ListingKind = body.kind === "temple" ? "temple" : "practitioner";
  const parsed = parseListing(body, kind);
  if (parsed.error === "contact") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (parsed.error === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });
  if (parsed.error) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "register", 6)) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const row = parsed.value;
  const id = randomUUID();
  await sql(
    `insert into directory_listings (
      id, kind, roles, status, full_name, photo_url, gender, birth_date, age, languages, gotra, experience_years,
      education, bio, phone, email, whatsapp, country, region, city, place_id, address, service_radius_km,
      offers_online, fee_range, rituals, rituals_other, services, services_other, deity, website, contact_person,
      timings, show_phone, show_email, show_whatsapp, consent_public, preferred_lang
    ) values (
      $1,$2,$3,'pending',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37
    )`,
    [
      id, row.kind, row.roles, row.full_name, row.photo_url, row.gender, row.birth_date, row.age, row.languages, row.gotra,
      row.experience_years, row.education, row.bio, row.phone, row.email, row.whatsapp, row.country, row.region, row.city,
      row.place_id, row.address, row.service_radius_km, row.offers_online, row.fee_range, row.rituals, row.rituals_other,
      row.services, row.services_other, row.deity, row.website, row.contact_person, row.timings, row.show_phone, row.show_email,
      row.show_whatsapp, row.consent_public, lang,
    ],
  );
  await geocodeListing(id).catch(() => null);
  await queueRegistrationReceived(row.email, lang);
  await recordSubmission(ipHash, "register");
  after(() => notifyModerationPending("registration", id));
  return NextResponse.json({
    ok: true,
    kind: "register",
    id,
    summary: {
      name: row.full_name,
      email: row.email || "",
      phone: row.phone || "",
      subject: row.kind === "temple" ? "Temple registration" : row.roles || "Practitioner registration",
      question: row.bio || "",
      date: "",
      city: row.city || "",
      listing_kind: row.kind,
    },
  });
}
