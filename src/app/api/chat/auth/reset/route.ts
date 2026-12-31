import { NextResponse } from "next/server";
import { clearPendingChatCodes } from "@/lib/chat-auth";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, isEmail } from "@/lib/validate";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const email = clean((body as { email?: unknown } | null)?.email, 160).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const ip = hashIp(clientIp(request));
  if (await rateLimited(ip, "chat-reset", 20)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  await recordSubmission(ip, "chat-reset");
  await clearPendingChatCodes(email);
  return NextResponse.json({ ok: true });
}
