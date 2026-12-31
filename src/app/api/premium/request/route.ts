import { after, NextResponse } from "next/server";
import { notifyModerationPending } from "@/lib/moderation-webhook";
import { queueRegistrationReceived } from "@/lib/registration-mail";
import { apiError, langFrom } from "@/lib/api-messages";
import { t } from "@/lib/i18n";
import {
  getPremiumConfig,
  isPremierContact,
  issuePremiumCode,
  normalizeContact,
  type PremiumPurpose,
} from "@/lib/premium";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) {
    return NextResponse.json({ ok: true, kind: "access-code", channel: "email" });
  }

  const parsed = normalizeContact(clean(body.contact, 160));
  if (!parsed) return NextResponse.json({ error: t(lang, "premiumNeedContact") }, { status: 400 });

  const purpose: PremiumPurpose = body.purpose === "premier" ? "premier" : "access";
  const config = await getPremiumConfig();
  if (!config.gating) {
    return NextResponse.json({ error: t(lang, "premiumOff") }, { status: 400 });
  }

  if (purpose === "premier" && !(await isPremierContact(parsed.contact))) {
    const ipHash = hashIp(clientIp(request));
    const contactHash = hashIp(parsed.contact);
    if ((await rateLimited(ipHash, "premium-request", 5)) || (await rateLimited(contactHash, "premium-request-contact", 3))) {
      return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
    }
    await recordSubmission(ipHash, "premium-request");
    await recordSubmission(contactHash, "premium-request-contact");
    const { randomUUID } = await import("node:crypto");
    const { sql } = await import("@/lib/db");
    const requestId = randomUUID();
    await sql(
      `insert into premium_access_requests (id, name, contact, contact_kind, note, status, preferred_lang)
       values ($1, $2, $3, $4, $5, 'pending', $6)`,
      [requestId, clean(body.name, 120), parsed.contact, parsed.kind, clean(body.note, 500) || clean(body.reason, 500), lang],
    );
    if (parsed.kind === "email") await queueRegistrationReceived(parsed.contact, lang, true);
    after(() => notifyModerationPending("premium_request", requestId));
    return NextResponse.json({
      ok: true,
      kind: "premier-request",
      id: requestId,
      channel: parsed.kind,
      status: "pending",
    });
  }

  const ipHash = hashIp(clientIp(request));
  const contactHash = hashIp(parsed.contact);
  if ((await rateLimited(ipHash, "premium-request", 5)) || (await rateLimited(contactHash, "premium-request-contact", 3))) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }

  const issued = await issuePremiumCode({ contact: parsed.contact, kind: parsed.kind, purpose });
  await recordSubmission(ipHash, "premium-request");
  await recordSubmission(contactHash, "premium-request-contact");

  const phone = parsed.kind === "phone";
  const kind = phone ? (purpose === "premier" ? "premier-phone" : "access-phone") : purpose === "premier" ? "premier-signin" : "access-code";
  return NextResponse.json({
    ok: true,
    kind,
    id: issued.id,
    channel: parsed.kind,
    summary: {
      name: "",
      email: parsed.kind === "email" ? parsed.contact : "",
      phone: phone ? parsed.contact : "",
      subject: phone ? "Phone access code" : "Access code",
      question: phone
        ? `A visitor asked for a ${purpose === "premier" ? "Premier" : "one-time"} code by phone ${parsed.contact}. Open /admin/premium and send the code by hand. The code is not in this email.`
        : "An email access code was requested.",
      date: "",
    },
  });
}
