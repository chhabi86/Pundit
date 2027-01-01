import { NextResponse } from "next/server";
import { appReviewCode, isAppReviewEmail } from "@/lib/app-review";
import { issueChatCode } from "@/lib/chat-auth";
import { chatError, chatRequestLang } from "@/lib/chat-errors";
import { devChatCodeRevealEnabled, requestHostNames } from "@/lib/deployment";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const input = body as { email?: unknown; lang?: unknown } | null;
  const lang = chatRequestLang(request, input?.lang);
  const email = clean(input?.email, 160).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: chatError(lang, "email") }, { status: 400 });
  const ip = hashIp(clientIp(request));
  const contact = hashIp(email);
  if (await rateLimited(ip, "chat-code", 5) || await rateLimited(contact, "chat-code-contact", 3)) {
    return NextResponse.json({ error: chatError(lang, "tooManyRequests") }, { status: 429 });
  }
  await recordSubmission(ip, "chat-code");
  await recordSubmission(contact, "chat-code-contact");
  if (isAppReviewEmail(email) && appReviewCode()) {
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }
  const code = await issueChatCode(email);
  const reveal = devChatCodeRevealEnabled(requestHostNames(request));
  return NextResponse.json(reveal ? { ok: true, devCode: code } : { ok: true }, {
    headers: { "Cache-Control": "no-store" },
  });
}
