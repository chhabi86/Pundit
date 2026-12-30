import { NextResponse } from "next/server";
import { listPendingModeration, moderationAuthorized } from "@/lib/moderation";

export async function GET(request: Request) {
  if (!(await moderationAuthorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const pending = await listPendingModeration();
  return NextResponse.json({ ok: true, ...pending });
}
