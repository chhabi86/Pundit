import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { geocodeListing } from "@/lib/directory-listings";
import { markOwnerDecision } from "@/lib/moderation";
import { clean, cleanMultiline } from "@/lib/validate";

const STATUSES = new Set(["pending", "approved", "rejected"]);

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 80);
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  if (body.action === "delete") {
    await sql("delete from provider_orders where listing_id = $1", [id]);
    await sql("delete from provider_images where listing_id = $1", [id]);
    await sql("delete from provider_offerings where listing_id = $1", [id]);
    await sql("delete from temple_pujas where listing_id = $1", [id]);
    await sql("delete from directory_listings where id = $1", [id]);
    return NextResponse.json({ ok: true });
  }

  const status = clean(body.status, 20);
  if (status && !STATUSES.has(status)) return NextResponse.json({ error: "Unknown status" }, { status: 400 });
  const fullName = clean(body.full_name, 120);
  const bio = cleanMultiline(body.bio, 2000);
  if (!fullName) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  await sql(
    `update directory_listings set
      status = coalesce(nullif($2, ''), status),
      full_name = $3,
      bio = $4,
      phone = $5,
      email = $6,
      city = $7,
      address = $8,
      rituals = $9,
      services = $10,
      show_phone = $11,
      show_email = $12,
      show_whatsapp = $13,
      updated_at = now()
     where id = $1`,
    [
      id,
      status === "approved" || status === "rejected" ? "" : status,
      fullName,
      bio,
      clean(body.phone, 24) || null,
      clean(body.email, 160).toLowerCase() || null,
      clean(body.city, 80),
      clean(body.address, 200),
      clean(body.rituals, 400),
      clean(body.services, 400),
      Boolean(body.show_phone),
      Boolean(body.show_email),
      Boolean(body.show_whatsapp),
    ],
  );
  if (status === "approved" || status === "rejected") {
    await markOwnerDecision("registration", id, status);
  }
  await geocodeListing(id).catch(() => null);
  return NextResponse.json({ ok: true });
}
