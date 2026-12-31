import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getIdentity, requireTeamRole } from "../../cursor/identity";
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

export async function configuredAdminKey(): Promise<string> {
  const { siteAdminKey } = await import("./deployment");
  return siteAdminKey();
}

export async function adminKeyMatches(candidate: string): Promise<boolean> {
  const expected = await configuredAdminKey();
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function storedOwnerUserId(): Promise<number | null> {
  const rows = await sql<{ value: string }>("select value from app_secrets where name = $1", ["owner_user_id"]);
  const value = Number(rows[0]?.value);
  return Number.isInteger(value) && value > 0 ? value : null;
}

/** Remember the signed-in owner after they prove the admin key. Later visits by that same person can open admin. */
export async function rememberOwnerFromAdminKey(headerSource: Headers): Promise<void> {
  const identity = await getIdentity(headerSource);
  if (!identity.verified || identity.kind !== "person" || identity.userId <= 0) return;
  if (identity.appVisibility !== "private") return;
  await sql(
    "insert into app_secrets (name, value) values ($1, $2) on conflict (name) do nothing",
    ["owner_user_id", String(identity.userId)],
  );
}

export function signedInOwner(
  identity: Awaited<ReturnType<typeof getIdentity>>,
  ownerUserId: number | null,
): boolean {
  if (!identity.verified || identity.kind !== "person") return false;
  // Person identity is issued only for private and team apps. Public apps get no person header.
  // A private app can be opened by invited viewers, so only the stored owner id counts.
  if (identity.appVisibility === "private") return ownerUserId !== null && identity.userId === ownerUserId;
  if (identity.appVisibility === "team") {
    return !(requireTeamRole(identity, ["admin"]) instanceof Response);
  }
  return false;
}

export async function getAdminAccess(headerSource?: Headers): Promise<AdminAccess> {
  const hdrs = headerSource ?? (await headers());
  const identity = await getIdentity(hdrs);
  if (identity.verified && signedInOwner(identity, await storedOwnerUserId())) {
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
  if (await configuredAdminKey()) return { ok: false, reason: "key" };
  return { ok: false, reason: "signin" };
}

function headerOrigin(value: string | null): string | null {
  if (!value || value === "null") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function requestIsSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = headerOrigin(request.headers.get("origin"));
  if (!origin) return false;
  const referer = request.headers.get("referer");
  if (!referer) return true;
  return headerOrigin(referer) === origin;
}
