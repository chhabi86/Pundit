import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { issuePremiumCode, normalizeContact } from "@/lib/premium";
import { approvedListingForContact } from "@/lib/provider";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ ok: true, channel: "email" });
  const parsed = normalizeContact(clean(body.contact, 160));
  if (!parsed) return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  const listing = await approvedListingForContact(parsed.contact);
  if (!listing) return NextResponse.json({ error: lang === "ne" ? "यो इमेल वा फोन स्वीकृत प्रदायकको होइन।" : lang === "hi" ? "यह ईमेल या फ़ोन स्वीकृत प्रदाता का नहीं है।" : "This email or phone is not an approved provider." }, { status: 400 });

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "provider-request", 5)) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }
  const issued = await issuePremiumCode({ contact: parsed.contact, kind: parsed.kind, purpose: "provider" });
  await recordSubmission(ipHash, "provider-request");
  const phone = parsed.kind === "phone";
  return NextResponse.json({
    ok: true,
    kind: phone ? "provider-phone" : "provider-signin",
    id: issued.id,
    channel: parsed.kind,
    summary: {
      name: listing.full_name,
      email: parsed.kind === "email" ? parsed.contact : "",
      phone: phone ? parsed.contact : "",
      subject: phone ? "Provider phone code" : "Provider sign-in",
      question: phone
        ? `An approved provider asked for a sign-in code by phone ${parsed.contact}. Open /admin/premium and send the code by hand. The code is not in this email.`
        : "A provider sign-in code was requested.",
      date: "",
    },
  });
}
