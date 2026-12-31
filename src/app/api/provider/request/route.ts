import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { issuePremiumCode, normalizeContact } from "@/lib/premium";
import { approvedListingForContact, listingForContact } from "@/lib/provider";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ ok: true, channel: "email" });
  const parsed = normalizeContact(clean(body.contact, 160));
  if (!parsed) return NextResponse.json({ error: apiError(lang, "errorContact") }, { status: 400 });
  const listing = await listingForContact(parsed.contact);
  if (listing?.status === "pending") {
    return NextResponse.json({
      error: lang === "ne"
        ? "तपाईंको दर्ता अझै समीक्षामा छ। स्वीकृत भएपछि इमेल आउनेछ।"
        : lang === "hi"
          ? "आपका पंजीकरण अभी समीक्षा में है। स्वीकृत होने पर ईमेल आएगा।"
          : "Your registration is still under review. You'll get an email once it's approved.",
      status: "pending",
    }, { status: 409 });
  }
  if (!listing || listing.status !== "approved") {
    return NextResponse.json({
      error: lang === "ne"
        ? "यो इमेल वा फोनका लागि स्वीकृत प्रदायक खाता भेटिएन। पहिले दर्ता गर्नुहोस्।"
        : lang === "hi"
          ? "इस ईमेल या फ़ोन के लिए कोई स्वीकृत प्रदाता खाता नहीं मिला। पहले पंजीकरण करें।"
          : "No approved provider account found for this email or phone. Register first.",
      status: listing?.status === "rejected" ? "rejected" : "missing",
      register: "/register",
    }, { status: 404 });
  }
  const approved = await approvedListingForContact(parsed.contact);
  if (!approved) {
    return NextResponse.json({ error: "No approved provider account found for this email or phone. Register first." }, { status: 404 });
  }

  const ipHash = hashIp(clientIp(request));
  const contactHash = hashIp(parsed.contact);
  if ((await rateLimited(ipHash, "provider-request", 5)) || (await rateLimited(contactHash, "provider-request-contact", 3))) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }
  const issued = await issuePremiumCode({ contact: parsed.contact, kind: parsed.kind, purpose: "provider" });
  await recordSubmission(ipHash, "provider-request");
  await recordSubmission(contactHash, "provider-request-contact");
  const phone = parsed.kind === "phone";
  return NextResponse.json({
    ok: true,
    sent: true,
    kind: phone ? "provider-phone" : "provider-signin",
    id: issued.id,
    channel: parsed.kind,
    summary: {
      name: approved.full_name,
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
