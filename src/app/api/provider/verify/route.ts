import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { asciiDigits, cookieOptions, normalizeContact, verifyPremiumCode } from "@/lib/premium";
import { PROVIDER_COOKIE } from "@/lib/provider";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  const parsed = normalizeContact(clean(body.contact, 160));
  const code = asciiDigits(clean(body.code, 12)).replace(/\s+/g, "");
  if (!parsed || !/^\d{6}$/.test(code)) return NextResponse.json({ error: apiError(lang, "errorRequired") }, { status: 400 });
  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "provider-verify", 8)) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }
  await recordSubmission(ipHash, "provider-verify");
  const result = await verifyPremiumCode({ contact: parsed.contact, code, purpose: "provider" });
  if (!result.ok) return NextResponse.json({ error: lang === "ne" ? "कोड मिलेन।" : lang === "hi" ? "कोड मेल नहीं खाया।" : "That code did not match." }, { status: 400 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PROVIDER_COOKIE, result.token, cookieOptions(result.maxAge));
  return response;
}
