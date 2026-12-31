import { NextResponse } from "next/server";
import { clearPendingChatCodes } from "@/lib/chat-auth";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { chatError, chatRequestLang } from "@/lib/chat-errors";
import { clean, isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const input = body as { email?: unknown; lang?: unknown } | null;
  const lang = chatRequestLang(request, input?.lang);
  const email = clean(input?.email, 160).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: chatError(lang, "email") }, { status: 400 });
  const ip = hashIp(clientIp(request));
  if (await rateLimited(ip, "chat-reset", 20)) {
    return NextResponse.json({ error: chatError(lang, "tooManyRequests") }, { status: 429 });
  }
  await recordSubmission(ip, "chat-reset");
  await clearPendingChatCodes(email);
  return NextResponse.json({ ok: true });
}
