import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { sql } from "@/lib/db";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline, contactOk, isDate, isTime } from "@/lib/validate";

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
  const question = cleanMultiline(body.question, 4000);

  if (!name || !question) {
    return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  }
  const contact = contactOk(email, phone);
  if (contact === "missing") return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  if (contact === "email") return NextResponse.json({ error: apiError(lang, "errorEmail") }, { status: 400 });
  if (contact === "phone") return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  if (birthDate && !isDate(birthDate)) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  if (birthTime && !isTime(birthTime)) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "question")) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const id = randomUUID();
  await sql(
    `insert into questions (id, name, email, phone, birth_date, birth_time, birth_place, question, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, 'new')`,
    [id, name, email || null, phone || null, birthDate || null, birthTime || null, birthPlace || null, question],
  );
  await recordSubmission(ipHash, "question");
  return NextResponse.json({
    ok: true,
    kind: "ask",
    id,
    summary: {
      name,
      email: email || "",
      phone: phone || "",
      subject: "Ask a question",
      question,
      date: birthDate || "",
      birth_time: birthTime || "",
      birth_place: birthPlace || "",
    },
  });
}
