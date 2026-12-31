import { NextResponse } from "next/server";
import { listEmailOutbox, markEmailDelivered, workerAuthorized, workerSecret } from "@/lib/premium";
import { listMailOutbox, markMailDelivered } from "@/lib/registration-mail";
import { listChatCodeOutbox, markChatCodesDelivered } from "@/lib/chat-auth";

async function denied() {
  if (!(await workerSecret())) return NextResponse.json({ error: "Worker secret is not configured" }, { status: 503 });
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function GET(request: Request) {
  if (!(await workerAuthorized(request))) return denied();
  const { devMailRecipient, devMailSubject } = await import("@/lib/deployment");
  const rows = await listEmailOutbox();
  const mail = await listMailOutbox();
  const chatCodes = await listChatCodeOutbox();
  const codeKind = (purpose: string) =>
    purpose === "premier" ? "premier-signin" : purpose === "provider" ? "provider-signin" : "access-code";
  const codeDeliveries = await Promise.all(rows.map(async (row) => ({
        id: row.id,
        to: await devMailRecipient(row.contact),
        from: "ask@mandavpanchang.com",
        subject: await devMailSubject(
          row.contact,
          row.purpose === "premier"
            ? "Your Mandav Panchang Premier code"
            : row.purpose === "provider"
              ? "Your Mandav Panchang provider code"
              : "Your Mandav Panchang access code",
        ),
        text:
          row.purpose === "premier"
            ? `Your Premier sign-in code is ${row.delivery_code}. Enter it on the site to sign in.`
            : row.purpose === "provider"
              ? `Your provider sign-in code is ${row.delivery_code}. Enter it on the site to sign in.`
              : `Your access code is ${row.delivery_code}. It is valid for 24 hours from when it was issued.`,
        code: row.delivery_code,
        purpose: row.purpose,
        kind: codeKind(row.purpose),
      })));
  const mailDeliveries = await Promise.all(mail.map(async (row) => ({
        id: row.id,
        to: await devMailRecipient(row.contact),
        from: "ask@mandavpanchang.com",
        subject: await devMailSubject(row.contact, row.subject),
        text: row.body,
        code: "",
        purpose: row.kind,
        kind: row.kind,
      })));
  const chatDeliveries = await Promise.all(chatCodes.map(async (row) => ({
    id: row.id,
    to: await devMailRecipient(row.email),
    from: "ask@mandavpanchang.com",
    subject: await devMailSubject(row.email, "Your Mandav Panchang chat sign-in code"),
    text: `Your chat sign-in code is ${row.delivery_code}. It expires in 10 minutes.`,
    code: row.delivery_code,
    purpose: "chat",
    kind: "access-code",
  })));
  return NextResponse.json({
    ok: true,
    deliveries: [...codeDeliveries, ...chatDeliveries, ...mailDeliveries].slice(0, 20),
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
