import { NextResponse } from "next/server";
import { apiError, langFrom } from "@/lib/api-messages";
import { t } from "@/lib/i18n";
import {
  PREMIUM_COOKIE,
  asciiDigits,
  cookieOptions,
  getPremiumConfig,
  normalizeContact,
  verifyPremiumCode,
  type PremiumPurpose,
} from "@/lib/premium";
import { clientIp, hashIp, honeypotFilled, rateLimited, recordSubmission } from "@/lib/spam";
import { clean } from "@/lib/validate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const lang = langFrom(body.lang);
  if (honeypotFilled(body.company_website)) {
    return NextResponse.json({ error: t(lang, "premiumBadCode") }, { status: 400 });
  }

  const config = await getPremiumConfig();
  if (!config.gating) return NextResponse.json({ error: t(lang, "premiumOff") }, { status: 400 });

  const parsed = normalizeContact(clean(body.contact, 160));
  const code = asciiDigits(clean(body.code, 12)).replace(/\s+/g, "");
  if (!parsed || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: t(lang, "premiumBadCode") }, { status: 400 });
  }

  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "premium-verify", 8)) {
    return NextResponse.json({ error: apiError(lang, "errorRate") }, { status: 429 });
  }
  await recordSubmission(ipHash, "premium-verify");

  const purpose: PremiumPurpose = body.purpose === "premier" ? "premier" : "access";
  const result = await verifyPremiumCode({ contact: parsed.contact, code, purpose });
  if (!result.ok) {
    const key = result.reason === "expired" ? "premiumExpired" : result.reason === "locked" ? "premiumLocked" : "premiumBadCode";
    return NextResponse.json({ error: t(lang, key) }, { status: 400 });
  }

  const response = NextResponse.json({
    ok: true,
    premier: result.kind === "premier",
    expiresAt: result.expiresAt.toISOString(),
  });
  response.cookies.set(PREMIUM_COOKIE, result.token, cookieOptions(result.maxAge));
  return response;
}
