import { NextResponse } from "next/server";
import { CHAT_COOKIE, latinChatCode, verifyChatCode } from "@/lib/chat-auth";
import { devFixedChatCodeEnabled, requestHostNames } from "@/lib/deployment";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const input = body as { email?: unknown; code?: unknown } | null;
  const email = clean(input?.email, 160).toLowerCase();
  const code = latinChatCode(clean(input?.code, 12));
  if (!isEmail(email) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Enter your email and six-digit code." }, { status: 400 });
  }
  const ip = hashIp(clientIp(request));
  if (await rateLimited(ip, "chat-verify", 15)) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }
  await recordSubmission(ip, "chat-verify");
  const session = await verifyChatCode(email, code, devFixedChatCodeEnabled(requestHostNames(request)));
  if (!session) return NextResponse.json({ error: "The code is invalid or expired." }, { status: 400 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CHAT_COOKIE, session.token, session.options);
  return response;
}
