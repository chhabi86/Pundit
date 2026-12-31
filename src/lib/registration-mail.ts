import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import type { Lang } from "@/lib/site";

export type MailKind = "registration-received" | "profile-approved";

function langOf(value: string | null | undefined): Lang {
  return value === "ne" || value === "hi" ? value : "en";
}

function receivedCopy(lang: Lang, premier: boolean) {
  if (lang === "ne") {
    return {
      subject: "माण्डव पञ्चाङ्ग: दर्ता प्राप्त भयो",
      body: premier
        ? "तपाईंको प्रिमियर अनुरोध प्राप्त भयो। यसको समीक्षा भइरहेको छ र प्रायः केही मिनेटमा स्वीकृत हुन्छ। स्वीकृत भएपछि अर्को इमेल आउनेछ।"
        : "तपाईंको दर्ता प्राप्त भयो। यसको समीक्षा भइरहेको छ र प्रायः केही मिनेटमा स्वीकृत हुन्छ। स्वीकृत भएपछि अर्को इमेल आउनेछ। त्यसपछि https://mandavpanchang.com/provider मा प्रवेश गर्नुहोस्।",
    };
  }
  if (lang === "hi") {
    return {
      subject: "माण्डव पंचांग: पंजीकरण मिल गया",
      body: premier
        ? "आपका प्रीमियर अनुरोध मिल गया है। इसकी समीक्षा हो रही है और आमतौर पर कुछ मिनट में स्वीकृत होता है। स्वीकृत होने पर एक और ईमेल आएगा।"
        : "आपका पंजीकरण मिल गया है। इसकी समीक्षा हो रही है और आमतौर पर कुछ मिनट में स्वीकृत होता है। स्वीकृत होने पर एक और ईमेल आएगा। फिर https://mandavpanchang.com/provider पर प्रवेश करें।",
    };
  }
  return {
    subject: "Mandav Panchang: registration received",
    body: premier
      ? "We received your Premier access request. It is being reviewed and is usually approved within a few minutes. You will get another email once it is approved."
      : "We received your registration. It is being reviewed and is usually approved within a few minutes. You will get another email once it is approved. Then sign in at https://mandavpanchang.com/provider.",
  };
}

function approvedCopy(lang: Lang, profileUrl: string) {
  if (lang === "ne") {
    return {
      subject: "तपाईंको माण्डव पञ्चाङ्ग प्रोफाइल स्वीकृत भयो",
      body: `तपाईंको प्रोफाइल स्वीकृत भयो। https://mandavpanchang.com/provider मा प्रवेश गर्नुहोस्। प्रोफाइल: ${profileUrl}`,
    };
  }
  if (lang === "hi") {
    return {
      subject: "आपकी माण्डव पंचांग प्रोफ़ाइल स्वीकृत हुई",
      body: `आपकी प्रोफ़ाइल स्वीकृत हो गई है। https://mandavpanchang.com/provider पर प्रवेश करें। प्रोफ़ाइल: ${profileUrl}`,
    };
  }
  return {
    subject: "Your Mandav Panchang profile is approved",
    body: `Your profile is approved. Sign in at https://mandavpanchang.com/provider. Profile: ${profileUrl}`,
  };
}

export function profileUrl(listing: { id: string; kind: string; roles: string }) {
  if (listing.kind === "temple") return `https://mandavpanchang.com/temples/${listing.id}`;
  if (listing.roles.split(",").includes("pandit")) return `https://mandavpanchang.com/pandits/${listing.id}`;
  return `https://mandavpanchang.com/jyotish/${listing.id}`;
}

export async function queueMail(kind: MailKind, contact: string, subject: string, body: string) {
  if (!contact.includes("@")) return;
  await sql(
    `insert into mail_outbox (id, kind, contact, subject, body) values ($1, $2, $3, $4, $5)`,
    [randomUUID(), kind, contact, subject, body],
  );
  const { flushDevOutbox } = await import("@/lib/dev-mail");
  await flushDevOutbox();
}

export async function queueRegistrationReceived(contact: string | null | undefined, lang: string, premier = false) {
  if (!contact || !contact.includes("@")) return;
  const copy = receivedCopy(langOf(lang), premier);
  await queueMail("registration-received", contact, copy.subject, copy.body);
}

export async function queueProfileApproved(listingId: string) {
  const rows = await sql<{ id: string; kind: string; roles: string; email: string | null; preferred_lang: string; status: string }>(
    "select id, kind, roles, email, preferred_lang, status from directory_listings where id = $1",
    [listingId],
  );
  const listing = rows[0];
  if (!listing?.email) return;
  const copy = approvedCopy(langOf(listing.preferred_lang), profileUrl(listing));
  await queueMail("profile-approved", listing.email, copy.subject, copy.body);
}

export async function listMailOutbox() {
  return sql<{ id: string; kind: string; contact: string; subject: string; body: string }>(
    `select id, kind, contact, subject, body
     from mail_outbox
     where delivered_at is null
     order by created_at asc
     limit 20`,
  );
}

export async function markMailDelivered(ids: string[]) {
  for (const id of ids) {
    await sql("update mail_outbox set delivered_at = now() where id = $1", [id]);
  }
}
