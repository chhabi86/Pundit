import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import {
  DEFAULT_PREMIUM_FEATURES,
  featureList,
  normalizeContact,
  parseFeatures,
  PREMIUM_FEATURES,
  type PremiumFeature,
} from "@/lib/premium";
import { clean, cleanMultiline } from "@/lib/validate";

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  if (body.kind === "gating") {
    const features = Array.isArray(body.features)
      ? featureList(body.features.filter((item): item is PremiumFeature => typeof item === "string" && (PREMIUM_FEATURES as readonly string[]).includes(item)))
      : DEFAULT_PREMIUM_FEATURES;
    await sql("update app_settings set premium_gating = $1, premium_features = $2, updated_at = now() where id = 1", [
      Boolean(body.premium_gating),
      features || DEFAULT_PREMIUM_FEATURES,
    ]);
    return NextResponse.json({ ok: true, features: parseFeatures(features) });
  }

  if (body.kind === "premier-add") {
    const parsed = normalizeContact(clean(body.contact, 160));
    if (!parsed) return NextResponse.json({ error: "Enter an email or phone" }, { status: 400 });
    await sql(
      `insert into premier_users (id, contact, contact_kind, note)
       values ($1, $2, $3, $4)
       on conflict (contact) do update set note = excluded.note`,
      [randomUUID(), parsed.contact, parsed.kind, clean(body.note, 200)],
    );
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "premier-remove") {
    const id = clean(body.id, 80);
    if (!id) return NextResponse.json({ error: "Missing user" }, { status: 400 });
    const rows = await sql<{ contact: string }>("delete from premier_users where id = $1 returning contact", [id]);
    if (rows[0]?.contact) {
      await sql("delete from premium_sessions where contact = $1 and kind = 'premier'", [rows[0].contact]);
    }
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "phone-sent") {
    const id = clean(body.id, 80);
    if (!id) return NextResponse.json({ error: "Missing request" }, { status: 400 });
    await sql("update premium_phone_requests set status = 'sent' where id = $1", [id]);
    await sql(
      `update premium_codes set delivered_at = now()
       where id = (select code_id from premium_phone_requests where id = $1)`,
      [id],
    );
    return NextResponse.json({ ok: true });
  }

  const id = clean(body.id, 40);
  const price = clean(body.price_note, 80);
  const description = cleanMultiline(body.description_en, 500);
  if (!id || !description) return NextResponse.json({ error: "Missing offer" }, { status: 400 });
  await sql(
    "update premium_offers set price_note = $2, description_en = $3, updated_at = now() where id = $1",
    [id, price, description],
  );
  return NextResponse.json({ ok: true });
}
