import { createHash } from "node:crypto";
import { sql } from "./db";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
    // The first hop can be set by the visitor. The last hop is the address the edge added.
    return hops[hops.length - 1] || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export function honeypotFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

export async function rateLimited(ipHash: string, kind: string, max = 8, windowMinutes = 60): Promise<boolean> {
  const minutes = Number.isFinite(windowMinutes) && windowMinutes > 0 ? Math.floor(windowMinutes) : 60;
  const rows = await sql<{ count: string }>(
    `select count(*)::text as count from submission_log
     where ip_hash = $1 and kind = $2 and created_at > now() - ($3::text || ' minutes')::interval`,
    [ipHash, kind, String(minutes)],
  );
  return Number(rows[0]?.count ?? 0) >= max;
}

export async function recordSubmission(ipHash: string, kind: string) {
  await sql("insert into submission_log (ip_hash, kind) values ($1, $2)", [ipHash, kind]);
}
