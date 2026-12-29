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

  const name = clean(body.name, 120);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 24);
  const message = cleanMultiline(body.message, 4000);
  if (!name || !message) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });
  if (contact === "phone") return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "contact")) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const id = randomUUID();
  await sql(
    `insert into contact_messages (id, name, email, phone, message, status) values ($1, $2, $3, $4, $5, 'new')`,
    [id, name, email || null, phone || null, message],
  );
  await recordSubmission(ipHash, "contact");
  return NextResponse.json({
    ok: true,
    kind: "contact",
    id,
    summary: {
      name,
      email: email || "",
      phone: phone || "",
      subject: "Contact",
      question: message,
      date: "",
    },
  });
}
