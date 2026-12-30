import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { sql } from "@/lib/db";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline, contactOk } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ ok: true });
  const listingId = clean(body.listing_id, 80);
  const offeringId = clean(body.offering_id, 80);
  const pujaId = clean(body.puja_id, 80);
  const name = clean(body.name, 120);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 24);
  const quantity = clean(body.quantity, 40);
  const neededOn = clean(body.needed_on, 40);
  const note = cleanMultiline(body.note, 1000);
  if (!listingId || !name || (!offeringId && !pujaId)) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });
  if (contact === "phone") return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });

  const listing = await sql<{ id: string; full_name: string; status: string }>(
    "select id, full_name, status from directory_listings where id = $1",
    [listingId],
  );
  if (listing[0]?.status !== "approved") return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });

  let title = "";
  if (offeringId) {
    const offering = await sql<{ title: string }>(
      "select title from provider_offerings where id = $1 and listing_id = $2 and status = 'approved'",
      [offeringId, listingId],
    );
    if (!offering[0]) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
    title = offering[0].title;
  } else {
    const puja = await sql<{ name: string }>(
      "select name from temple_pujas where id = $1 and listing_id = $2 and status = 'approved'",
      [pujaId, listingId],
    );
    if (!puja[0]) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
    title = puja[0].name;
  }

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "order", 8)) return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  const id = randomUUID();
  await sql(
    `insert into provider_orders (id, listing_id, offering_id, puja_id, name, email, phone, quantity, needed_on, note, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new')`,
    [id, listingId, offeringId || null, pujaId || null, name, email || null, phone || null, quantity, neededOn, note],
  );
  await recordSubmission(ipHash, "order");
  return NextResponse.json({
    ok: true,
    kind: "order",
    id,
    summary: {
      name,
      email: email || "",
      phone: phone || "",
      subject: `Order: ${title}`,
      question: note || title,
      date: neededOn,
      provider: listing[0].full_name,
      quantity,
    },
  });
}
