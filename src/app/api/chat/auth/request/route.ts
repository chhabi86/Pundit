import { NextResponse } from "next/server";
import { issueChatCode } from "@/lib/chat-auth";
import { devChatCodeRevealEnabled, requestHostNames } from "@/lib/deployment";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const email = clean((body as { email?: unknown } | null)?.email, 160).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const ip = hashIp(clientIp(request));
  const contact = hashIp(email);
  if (await rateLimited(ip, "chat-code", 5) || await rateLimited(contact, "chat-code-contact", 3)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  await recordSubmission(ip, "chat-code");
  await recordSubmission(contact, "chat-code-contact");
  const code = await issueChatCode(email);
  const reveal = devChatCodeRevealEnabled(requestHostNames(request));
  return NextResponse.json(reveal ? { ok: true, devCode: code } : { ok: true }, {
    headers: { "Cache-Control": "no-store" },
  });
}
