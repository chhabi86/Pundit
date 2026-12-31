import { NextResponse } from "next/server";
import { markChatCodesDelivered } from "@/lib/chat-auth";
import { pendingOutboxDeliveries } from "@/lib/outbox-deliveries";
import { markEmailDelivered, workerAuthorized, workerSecret } from "@/lib/premium";
import { markMailDelivered } from "@/lib/registration-mail";

async function denied() {
  if (!(await workerSecret())) return NextResponse.json({ error: "Worker secret is not configured" }, { status: 503 });
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function GET(request: Request) {
  if (!(await workerAuthorized(request))) return denied();
  return NextResponse.json({
    ok: true,
    deliveries: await pendingOutboxDeliveries(),
  });
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (!(await workerAuthorized(request, raw))) return denied();
  const body = (raw ? JSON.parse(raw) : {}) as { ids?: unknown };
  const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is string => typeof id === "string" && id.length > 0 && id.length < 80) : [];
  await markEmailDelivered(ids);
  await markMailDelivered(ids);
  await markChatCodesDelivered(ids);
  return NextResponse.json({ ok: true, delivered: ids.length });
}
