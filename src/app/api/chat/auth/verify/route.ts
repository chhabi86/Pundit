import { NextResponse } from "next/server";
import { appReviewCode, appReviewCodeMatches, isAppReviewEmail } from "@/lib/app-review";
import { CHAT_COOKIE, latinChatCode, openChatSession, verifyChatCode } from "@/lib/chat-auth";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { chatError, chatRequestLang } from "@/lib/chat-errors";
import { clean, isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const input = body as { email?: unknown; code?: unknown; lang?: unknown } | null;
  const lang = chatRequestLang(request, input?.lang);
  const email = clean(input?.email, 160).toLowerCase();
  const code = latinChatCode(clean(input?.code, 12));
  if (!isEmail(email) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: chatError(lang, "code") }, { status: 400 });
  }
  const reviewLogin = isAppReviewEmail(email) && Boolean(appReviewCode());
  const ip = hashIp(clientIp(request));
  const contact = hashIp(email);
  if (reviewLogin) {
    if (await rateLimited(ip, "chat-review-verify", 10, 15) || await rateLimited(contact, "chat-review-verify-email", 10, 15)) {
      return NextResponse.json({ error: chatError(lang, "reviewTooManyAttempts") }, { status: 429 });
    }
  } else if (await rateLimited(ip, "chat-verify", 15)) {
    return NextResponse.json({ error: chatError(lang, "tooManyAttempts") }, { status: 429 });
  } else {
    await recordSubmission(ip, "chat-verify");
  }
  const session = appReviewCodeMatches(email, code) ? await openChatSession(email) : await verifyChatCode(email, code);
  if (!session) {
    if (reviewLogin) {
      await recordSubmission(ip, "chat-review-verify");
      await recordSubmission(contact, "chat-review-verify-email");
    }
    return NextResponse.json({ error: chatError(lang, "badCode") }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CHAT_COOKIE, session.token, session.options);
  return response;
}
