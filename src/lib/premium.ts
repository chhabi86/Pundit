import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { isNativeAppUserAgent } from "@/lib/native-app";
import { sql } from "./db";
import { isEmail, isPhone } from "./validate";

export const PREMIUM_COOKIE = "bajgain_premium";
export const PREMIUM_FEATURES = [
  "kundli_print",
  "cheena_print",
  "kundli_detail",
  "guna_detail",
  "page_print",
] as const;

export type PremiumFeature = (typeof PREMIUM_FEATURES)[number];
export type PremiumPurpose = "access" | "premier" | "provider";
export type ContactKind = "email" | "phone";

export const DEFAULT_PREMIUM_FEATURES = PREMIUM_FEATURES.join(",");
export const ACCESS_HOURS = 24;
export const PREMIER_DAYS = 30;
export const MAX_CODE_ATTEMPTS = 5;

export type PremiumConfig = {
  gating: boolean;
  features: PremiumFeature[];
};

export type PremiumViewer = {
  gating: boolean;
  features: PremiumFeature[];
  unlocked: boolean;
  premier: boolean;
  expiresAt: string | null;
};

const FEATURE_SET = new Set<string>(PREMIUM_FEATURES);

export function parseFeatures(value: string | null | undefined): PremiumFeature[] {
  const items = (value ?? DEFAULT_PREMIUM_FEATURES)
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is PremiumFeature => FEATURE_SET.has(item));
  return [...new Set(items)];
}

export function featureList(features: PremiumFeature[]): string {
  return PREMIUM_FEATURES.filter((feature) => features.includes(feature)).join(",");
}

export function asciiDigits(value: string): string {
  return value.replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit)));
}

export function normalizeContact(raw: string): { contact: string; kind: ContactKind } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.includes("@")) {
    const email = trimmed.toLowerCase();
    return isEmail(email) ? { contact: email, kind: "email" } : null;
  }
  const phone = trimmed.replace(/[^\d+]/g, "");
  const digits = phone.replace(/\D/g, "");
  if (!isPhone(trimmed) || digits.length < 7) return null;
  return { contact: phone.startsWith("+") ? `+${digits}` : digits, kind: "phone" };
}

export function hashCode(code: string, pepper: string): string {
  return createHash("sha256").update(`${pepper}:${asciiDigits(code).trim()}`).digest("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function makeCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function accessExpiry(issuedAt: Date): Date {
  return new Date(issuedAt.getTime() + ACCESS_HOURS * 60 * 60 * 1000);
}

export function premierExpiry(issuedAt: Date): Date {
  return new Date(issuedAt.getTime() + PREMIER_DAYS * 24 * 60 * 60 * 1000);
}

export async function workerSecret(): Promise<string> {
  const { siteWorkerSecret } = await import("./deployment");
  return siteWorkerSecret();
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function workerAuthorized(request: Request, body = ""): Promise<boolean> {
  const secret = await workerSecret();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const shared = request.headers.get("x-mandav-worker-secret")?.trim() ?? "";
  if (bearer && safeEqual(bearer, secret)) return true;
  if (shared && safeEqual(shared, secret)) return true;

  const timestamp = request.headers.get("x-mandav-timestamp")?.trim() ?? "";
  const signature = request.headers.get("x-mandav-signature")?.trim() ?? "";
  if (!timestamp || !signature) return false;
  const issued = Number(timestamp);
  if (!Number.isFinite(issued) || Math.abs(Date.now() / 1000 - issued) > 300) return false;
  const url = new URL(request.url);
  const payload = `${timestamp}.${request.method.toUpperCase()}.${url.pathname}.${body}`;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  return safeEqual(signature, expected);
}

async function pepper(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_secrets where name = $1", ["premium_code"]);
  if (existing[0]?.value) return existing[0].value;
  const value = randomBytes(32).toString("hex");
  await sql("insert into app_secrets (name, value) values ($1, $2) on conflict (name) do nothing", [
    "premium_code",
    value,
  ]);
  const stored = await sql<{ value: string }>("select value from app_secrets where name = $1", ["premium_code"]);
  return stored[0]?.value ?? value;
}

export async function getPremiumConfig(): Promise<PremiumConfig> {
  const rows = await sql<{ premium_gating: boolean; premium_features: string }>(
    "select premium_gating, premium_features from app_settings where id = 1",
  );
  return {
    gating: Boolean(rows[0]?.premium_gating),
    features: parseFeatures(rows[0]?.premium_features),
  };
}

export function featureGated(config: PremiumConfig, feature: PremiumFeature): boolean {
  return config.gating && config.features.includes(feature);
}

function cookieValue(header: string | null, name: string): string {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export async function sessionFromToken(token: string | undefined): Promise<{
  contact: string;
  kind: PremiumPurpose;
  expiresAt: string;
} | null> {
  if (!token) return null;
  const rows = await sql<{ contact: string; kind: PremiumPurpose; expires_at: string }>(
    `select contact, kind, expires_at::text as expires_at
     from premium_sessions
     where token_hash = $1 and expires_at > now()`,
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row) return null;
  if (row.kind === "premier") {
    const premier = await sql<{ id: string }>("select id from premier_users where contact = $1", [row.contact]);
    if (!premier[0]) return null;
  }
  if (row.kind === "provider") {
    const listing = await sql<{ id: string; email: string | null; phone: string | null }>(
      "select id, email, phone from directory_listings where status = 'approved'",
    );
    const { contactMatchesListing } = await import("./provider");
    if (!listing.some((item) => contactMatchesListing(item, row.contact))) return null;
  }
  return { contact: row.contact, kind: row.kind, expiresAt: row.expires_at };
}

export async function getPremiumViewer(request?: Request): Promise<PremiumViewer> {
  const config = await getPremiumConfig();
  let userAgent = request?.headers.get("user-agent") ?? "";
  if (!request) {
    try {
      userAgent = (await headers()).get("user-agent") ?? "";
    } catch {
      userAgent = "";
    }
  }
  if (isNativeAppUserAgent(userAgent)) {
    return {
      gating: false,
      features: config.features,
      unlocked: true,
      premier: false,
      expiresAt: null,
    };
  }
  const token = request
    ? cookieValue(request.headers.get("cookie"), PREMIUM_COOKIE)
    : (await cookies()).get(PREMIUM_COOKIE)?.value;
  const session = config.gating ? await sessionFromToken(token) : null;
  return {
    gating: config.gating,
    features: config.features,
    unlocked: Boolean(session),
    premier: session?.kind === "premier",
    expiresAt: session?.expiresAt ?? null,
  };
}

export async function viewerHasFeature(request: Request | undefined, feature: PremiumFeature): Promise<boolean> {
  const viewer = await getPremiumViewer(request);
  if (!featureGated(viewer, feature)) return true;
  return viewer.unlocked;
}

export async function isPremierContact(contact: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("select id from premier_users where contact = $1", [contact]);
  return Boolean(rows[0]);
}

export async function issuePremiumCode(input: {
  contact: string;
  kind: ContactKind;
  purpose: PremiumPurpose;
}): Promise<{ id: string; expiresAt: Date }> {
  const code = makeCode();
  const issuedAt = new Date();
  const expiresAt = accessExpiry(issuedAt);
  const id = randomUUID();
  await sql(
    `insert into premium_codes (id, contact, contact_kind, purpose, code_hash, delivery_code, issued_at, expires_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, input.contact, input.kind, input.purpose, hashCode(code, await pepper()), code, issuedAt.toISOString(), expiresAt.toISOString()],
  );
  if (input.kind === "phone") {
    await sql(
      `insert into premium_phone_requests (id, code_id, phone, purpose, status)
       values ($1, $2, $3, $4, 'new')`,
      [randomUUID(), id, input.contact, input.purpose],
    );
  }
  return { id, expiresAt };
}

export async function verifyPremiumCode(input: {
  contact: string;
  code: string;
  purpose: PremiumPurpose;
}): Promise<
  | { ok: true; token: string; kind: PremiumPurpose; expiresAt: Date; maxAge: number }
  | { ok: false; reason: "invalid" | "expired" | "locked" }
> {
  const rows = await sql<{
    id: string;
    code_hash: string;
    purpose: PremiumPurpose;
    expires_at: string;
    issued_at: string;
    attempts: number;
    used_at: string | null;
  }>(
    `select id, code_hash, purpose, expires_at::text as expires_at, issued_at::text as issued_at, attempts, used_at::text as used_at
     from premium_codes
     where contact = $1 and purpose = $2
     order by issued_at desc
     limit 1`,
    [input.contact, input.purpose],
  );
  const row = rows[0];
  if (!row || row.used_at) return { ok: false, reason: "invalid" };
  if (new Date(row.expires_at).getTime() <= Date.now()) return { ok: false, reason: "expired" };
  if (row.attempts >= MAX_CODE_ATTEMPTS) return { ok: false, reason: "locked" };

  const expected = hashCode(input.code, await pepper());
  if (!safeEqual(row.code_hash, expected)) {
    await sql("update premium_codes set attempts = attempts + 1 where id = $1", [row.id]);
    return { ok: false, reason: row.attempts + 1 >= MAX_CODE_ATTEMPTS ? "locked" : "invalid" };
  }

  if (input.purpose === "premier" && !(await isPremierContact(input.contact))) {
    return { ok: false, reason: "invalid" };
  }
  if (input.purpose === "provider") {
    const listing = await sql<{ email: string | null; phone: string | null }>(
      "select email, phone from directory_listings where status = 'approved'",
    );
    const { contactMatchesListing } = await import("./provider");
    if (!listing.some((item) => contactMatchesListing(item, input.contact))) return { ok: false, reason: "invalid" };
  }

  await sql("update premium_codes set used_at = now(), delivery_code = null where id = $1", [row.id]);
  await sql("update premium_phone_requests set status = 'used' where code_id = $1 and status <> 'used'", [row.id]);

  const kind: PremiumPurpose = input.purpose;
  const issuedAt = new Date();
  const expiresAt = kind === "premier" || kind === "provider" ? premierExpiry(issuedAt) : new Date(row.expires_at);
  const maxAge = Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  const token = randomBytes(32).toString("hex");
  await sql(
    `insert into premium_sessions (id, token_hash, contact, kind, issued_at, expires_at)
     values ($1, $2, $3, $4, $5, $6)`,
    [randomUUID(), hashToken(token), input.contact, kind, issuedAt.toISOString(), expiresAt.toISOString()],
  );
  return { ok: true, token, kind, expiresAt, maxAge };
}

export async function listEmailOutbox() {
  return sql<{
    id: string;
    contact: string;
    purpose: PremiumPurpose;
    delivery_code: string;
    expires_at: string;
  }>(
    `select id, contact, purpose, delivery_code, expires_at::text as expires_at
     from premium_codes
     where contact_kind = 'email'
       and delivery_code is not null
       and delivered_at is null
       and used_at is null
       and expires_at > now()
     order by issued_at asc
     limit 20`,
  );
}

export async function markEmailDelivered(ids: string[]) {
  for (const id of ids) {
    await sql(
      `update premium_codes
       set delivered_at = now(), delivery_code = null
       where id = $1 and contact_kind = 'email'`,
      [id],
    );
  }
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
