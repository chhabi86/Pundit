import { sql } from "@/lib/db";
import { CHAT_COOKIE, chatCustomer } from "@/lib/chat-auth";
import { PREMIUM_COOKIE, cookieOptions, hashToken } from "@/lib/premium";
import { PROVIDER_COOKIE, getProviderSession } from "@/lib/provider";

function cookieValue(header: string | null, name: string) {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export async function clearPremiumSession(request: Request, contact?: string) {
  const token = cookieValue(request.headers.get("cookie"), PREMIUM_COOKIE);
  if (token) {
    await sql("delete from premium_sessions where token_hash = $1", [hashToken(token)]);
  }
  if (contact) {
    await sql("delete from premium_sessions where contact = $1", [contact]);
    await sql("delete from premium_codes where contact = $1", [contact]).catch(() => undefined);
  }
}

export function clearCookie() {
  return { ...cookieOptions(0), maxAge: 0 };
}

export async function deleteChatAccount(request: Request) {
  const customer = await chatCustomer(request);
  if (!customer) return null;
  await sql("delete from chat_codes where email = $1", [customer.email]);
  await sql("delete from chat_customers where id = $1", [customer.id]);
  await clearPremiumSession(request, customer.email);
  return customer;
}

export async function deleteProviderAccount(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return null;
  const listing = session.listing;
  await sql(
    `update directory_listings
     set status = 'rejected', consent_public = false, email = null, phone = null, whatsapp = null,
         show_email = false, show_phone = false, show_whatsapp = false, updated_at = now()
     where id = $1`,
    [listing.id],
  );
  await sql("update provider_offerings set status = 'rejected', updated_at = now() where listing_id = $1", [listing.id]);
  await sql("update provider_images set status = 'rejected' where listing_id = $1", [listing.id]);
  await sql("update temple_pujas set status = 'rejected', updated_at = now() where listing_id = $1", [listing.id]).catch(() => undefined);
  await clearPremiumSession(request, session.contact);
  const token = cookieValue(request.headers.get("cookie"), PROVIDER_COOKIE);
  if (token) await sql("delete from premium_sessions where token_hash = $1", [hashToken(token)]);
  return session;
}

export { CHAT_COOKIE, PREMIUM_COOKIE, PROVIDER_COOKIE };
