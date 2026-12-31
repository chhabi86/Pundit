import { listChatCodeOutbox } from "@/lib/chat-auth";
import { devMailRecipient, devMailSubject } from "@/lib/deployment";
import { listEmailOutbox } from "@/lib/premium";
import { listMailOutbox } from "@/lib/registration-mail";

export type OutboxDelivery = {
  id: string;
  to: string;
  from: string;
  subject: string;
  text: string;
  code: string;
  purpose: string;
  kind: string;
};

const codeKind = (purpose: string) =>
  purpose === "premier" ? "premier-signin" : purpose === "provider" ? "provider-signin" : "access-code";

export async function pendingOutboxDeliveries(): Promise<OutboxDelivery[]> {
  const rows = await listEmailOutbox();
  const mail = await listMailOutbox();
  const chatCodes = await listChatCodeOutbox();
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
  return [...codeDeliveries, ...chatDeliveries, ...mailDeliveries].slice(0, 20);
}
