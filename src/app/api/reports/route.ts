import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { notifyModerationPending } from "@/lib/moderation-webhook";
import { sql } from "@/lib/db";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { clean, cleanMultiline } from "@/lib/validate";

const TARGETS = new Set(["listing", "offering", "image", "puja", "chat_answer"]);
const REASONS = new Set(["objectionable", "abuse", "spam", "other"]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const targetType = clean(body.targetType, 40);
  const targetId = clean(body.targetId, 120);
  const listingId = clean(body.listingId, 80);
  const reason = clean(body.reason, 40);
  const note = cleanMultiline(body.note, 500);
  const excerpt = cleanMultiline(body.excerpt, 500);
  if (!TARGETS.has(targetType) || !targetId || !REASONS.has(reason)) {
    return NextResponse.json({ error: "Send a report target and reason" }, { status: 400 });
  }
  const ip = hashIp(clientIp(request));
  if (await rateLimited(ip, "content-report", 8)) {
    return NextResponse.json({ error: "Too many reports" }, { status: 429 });
  }
  await recordSubmission(ip, "content-report");
  const id = randomUUID();
  await sql(
    `insert into content_reports (id, target_type, target_id, listing_id, reason, note, excerpt, status)
     values ($1, $2, $3, $4, $5, $6, $7, 'pending')`,
    [id, targetType, targetId, listingId || null, reason, note, excerpt],
  );
  after(() => notifyModerationPending("content_report", id));
  return NextResponse.json({ ok: true, id });
}
