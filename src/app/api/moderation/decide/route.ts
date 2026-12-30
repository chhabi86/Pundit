import { NextResponse } from "next/server";
import {
  decideModeration,
  MODERATION_TYPES,
  moderationAuthorized,
  type ModerationDecision,
  type ModerationType,
} from "@/lib/moderation";
import { clean, cleanMultiline } from "@/lib/validate";

const DECISIONS = new Set(["approve", "reject", "hold"]);

export async function POST(request: Request) {
  if (!(await moderationAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const type = clean(body.type, 40) as ModerationType;
  const id = clean(body.id, 80);
  const decision = clean(body.decision, 20) as ModerationDecision;
  const note = cleanMultiline(body.note, 500);
  if (!MODERATION_TYPES.includes(type) || !id || !DECISIONS.has(decision)) {
    return NextResponse.json({ error: "Send type, id, and decision" }, { status: 400 });
  }
  const item = await decideModeration({ type, id, decision, note, decidedBy: "auto-review" });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, item });
}
