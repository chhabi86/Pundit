import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getIdentity } from "../../cursor/identity";
import { sql } from "./db";
import { ADMIN_COOKIE } from "./site";

export type AdminAccess =
  | { ok: true; label: string; simulated: boolean }
  | { ok: false; reason: "signin" | "key" };

async function sessionSecret(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_secrets where name = $1", [
    "admin_session",
  ]);
  if (existing[0]?.value) return existing[0].value;
  const value = randomBytes(32).toString("hex");
  await sql(
    "insert into app_secrets (name, value) values ($1, $2) on conflict (name) do nothing",
    ["admin_session", value],
  );
  const stored = await sql<{ value: string }>("select value from app_secrets where name = $1", [
    "admin_session",
  ]);
  return stored[0]?.value ?? value;
}

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function issueAdminCookie(): Promise<string> {
  const secret = await sessionSecret();
  const payload = `owner.${Date.now()}`;
  return `${payload}.${sign(secret, payload)}`;
}

async function cookieValid(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const secret = await sessionSecret();
  const expected = sign(secret, payload);
  const a = Buffer.from(parts[2] ?? "", "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const issued = Number(parts[1]);
  return Number.isFinite(issued) && Date.now() - issued < 1000 * 60 * 60 * 24 * 14;
}

export function configuredAdminKey(): string {
  return process.env.BAJGAIN_ADMIN_KEY?.trim() ?? "";
}

export function adminKeyMatches(candidate: string): boolean {
  const expected = configuredAdminKey();
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

const OWNER_SUB_SECRET = "admin_owner_sub";

async function ownerIdentityMatches(sub: string): Promise<boolean> {
  const existing = await sql<{ value: string }>("select value from app_secrets where name = $1", [
    OWNER_SUB_SECRET,
  ]);
  if (existing[0]?.value) return existing[0].value === sub;
  await sql("insert into app_secrets (name, value) values ($1, $2) on conflict (name) do nothing", [
    OWNER_SUB_SECRET,
    sub,
  ]);
  const stored = await sql<{ value: string }>("select value from app_secrets where name = $1", [
    OWNER_SUB_SECRET,
  ]);
  return stored[0]?.value === sub;
}

export async function getAdminAccess(headerSource?: Headers): Promise<AdminAccess> {
  const hdrs = headerSource ?? (await headers());
  const identity = await getIdentity(hdrs);
  if (identity.verified && identity.kind === "person" && (await ownerIdentityMatches(identity.sub))) {
    return {
      ok: true,
      label: identity.name || "Owner",
      simulated: identity.simulated,
    };
  }
  const store = await cookies();
  if (await cookieValid(store.get(ADMIN_COOKIE)?.value)) {
    return { ok: true, label: "Owner", simulated: false };
  }
  if (configuredAdminKey()) return { ok: false, reason: "key" };
  return { ok: false, reason: "signin" };
}

export function requestIsSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}
