import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { notifyModerationPending } from "@/lib/moderation-webhook";
import { sql } from "@/lib/db";
import { getProviderSession, IMAGE_MAX_BYTES, IMAGE_TYPES } from "@/lib/provider";

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const form = await request.formData();
  const listingId = typeof form.get("listing_id") === "string" ? String(form.get("listing_id")) : "";
  if (listingId && listingId !== session.listing.id) {
    return NextResponse.json({ error: "You can only edit your own page" }, { status: 403 });
  }
  const file = form.get("image");
  const offeringId = typeof form.get("offering_id") === "string" ? String(form.get("offering_id")) : "";
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a picture" }, { status: 400 });
  if (!IMAGE_TYPES.has(file.type)) return NextResponse.json({ error: "Use a JPG, PNG, or WebP picture" }, { status: 400 });
  if (file.size <= 0 || file.size > IMAGE_MAX_BYTES) return NextResponse.json({ error: "Picture must be under 1.5 MB" }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  await sql(
    `insert into provider_images (id, listing_id, offering_id, mime, bytes_base64, status)
     values ($1, $2, $3, $4, $5, 'pending')`,
    [id, session.listing.id, offeringId || null, file.type, bytes.toString("base64")],
  );
  after(() => notifyModerationPending("provider_image", id));
  return NextResponse.json({ ok: true, id });
}
