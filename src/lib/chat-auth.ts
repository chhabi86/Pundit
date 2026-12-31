import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { getIdentity } from "../../cursor/identity";
import { sql } from "./db";
import { devChatSkipSignInEnabled, requestHostNames } from "./deployment";
import { cookieOptions, hashToken } from "./premium";

export const CHAT_COOKIE = "mandav_chat";
const SESSION_SECONDS = 30 * 24 * 60 * 60;

function codeHash(salt: string, code: string) {
  return createHash("sha256").update(`${salt}:${code}`).digest("hex");
}

export function latinChatCode(code: string) {
  return code.replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit))).replace(/\D/g, "");
}

export async function clearPendingChatCodes(email: string) {
  await sql(
    `update chat_codes
     set expires_at = now(), delivery_code = null
     where email = $1 and used_at is null and expires_at > now()`,
    [email],
  );
}

export async function issueChatCode(email: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const salt = randomBytes(32).toString("hex");
  await sql(
    `insert into chat_codes (id, email, code_hash, salt, delivery_code, expires_at)
     values ($1, $2, $3, $4, $5, $6)`,
    [randomUUID(), email, codeHash(salt, code), salt, code, new Date(Date.now() + 10 * 60_000).toISOString()],
  );
  return code;
}

export async function verifyChatCode(email: string, code: string) {
  const rows = await sql<{ id: string; salt: string }>(
    `select id, salt from chat_codes where email = $1 order by created_at desc, id desc limit 1`,
    [email],
  );
  const row = rows[0];
  if (!row) return null;
  const matched = await sql<{ id: string; used_at: string | null }>(
    `update chat_codes set attempts = attempts + 1,
       used_at = case when code_hash = $2 then now() else null end,
       delivery_code = case when code_hash = $2 then null else delivery_code end
     where id = $1 and used_at is null and expires_at > now() and attempts < 5
     returning id, used_at::text as used_at`,
    [row.id, codeHash(row.salt, code)],
  );
  const result = matched[0];
  if (!result?.used_at) return null;
  const customers = await sql<{ id: string }>(
    `insert into chat_customers (id, email) values ($1, $2)
     on conflict (email) do update set email = excluded.email returning id`,
    [randomUUID(), email],
  );
  const token = randomBytes(32).toString("hex");
  await sql("insert into chat_sessions (token_hash, customer_id, expires_at) values ($1, $2, $3)", [
    hashToken(token), customers[0].id, new Date(Date.now() + SESSION_SECONDS * 1000).toISOString(),
  ]);
  return { token, options: cookieOptions(SESSION_SECONDS) };
}

const DEV_OWNER_EMAIL = "dev-owner@mandav.local";

export async function openChatCustomer(request: Request) {
  const existing = await chatCustomer(request);
  if (existing) return { customer: existing, setCookie: null as null | { token: string; options: ReturnType<typeof cookieOptions> } };
  if (!devChatSkipSignInEnabled(requestHostNames(request))) return { customer: null, setCookie: null };
  const identity = await getIdentity(request);
  const email = identity.verified && identity.kind === "person" && identity.emailVerified && identity.email
    ? identity.email.trim().toLowerCase()
    : DEV_OWNER_EMAIL;
  const customers = await sql<{ id: string; email: string; birth_date: string | null; birth_time: string | null; place_id: string | null }>(
    `insert into chat_customers (id, email) values ($1, $2)
     on conflict (email) do update set email = excluded.email
     returning id, email, birth_date, birth_time, place_id`,
    [randomUUID(), email],
  );
  const token = randomBytes(32).toString("hex");
  await sql("insert into chat_sessions (token_hash, customer_id, expires_at) values ($1, $2, $3)", [
    hashToken(token), customers[0].id, new Date(Date.now() + SESSION_SECONDS * 1000).toISOString(),
  ]);
  return { customer: customers[0], setCookie: { token, options: cookieOptions(SESSION_SECONDS) } };
}

export async function chatCustomer(request: Request) {
  const cookie = (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${CHAT_COOKIE}=`));
  if (!cookie) return null;
  const token = cookie.slice(CHAT_COOKIE.length + 1);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const rows = await sql<{ id: string; email: string; birth_date: string | null; birth_time: string | null; place_id: string | null }>(
    `select c.id, c.email, c.birth_date, c.birth_time, c.place_id
     from chat_sessions s join chat_customers c on c.id = s.customer_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

export async function listChatCodeOutbox() {
  await sql("update chat_codes set delivery_code = null where delivery_code is not null and expires_at <= now()");
  return sql<{ id: string; email: string; delivery_code: string }>(
    `select id, email, delivery_code from chat_codes
     where delivery_code is not null and delivered_at is null and used_at is null and expires_at > now()
     order by created_at asc limit 20`,
  );
}

export async function markChatCodesDelivered(ids: string[]) {
  for (const id of ids) {
    await sql("update chat_codes set delivered_at = now(), delivery_code = null where id = $1", [id]);
  }
}
