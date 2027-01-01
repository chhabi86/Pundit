import { NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { markOwnerDecision } from "@/lib/moderation";
import { clean, cleanMultiline } from "@/lib/validate";

export async function PATCH(request: Request) {
  const denied = await requireAdminRequest(request, true);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = clean(body.id, 80);
  const status = body.status === "approved" || body.status === "rejected" ? body.status : "";
  if (body.kind === "offering" && id && status) {
    await markOwnerDecision("provider_offering", id, status);
    return NextResponse.json({ ok: true });
  }
  if (body.kind === "image" && id && status) {
    await markOwnerDecision("provider_image", id, status);
    return NextResponse.json({ ok: true });
  }
  if (body.kind === "puja" && id && status) {
    await markOwnerDecision("temple_puja", id, status);
    return NextResponse.json({ ok: true });
  }
  if (body.kind === "report" && id && status) {
    await markOwnerDecision("content_report", id, status);
    return NextResponse.json({ ok: true });
  }
  if (body.kind === "template") {
    const slug = clean(body.slug, 40);
    const nameEn = clean(body.name_en, 80);
    if (!slug || !nameEn) return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    const templateId = id || slug;
    await sql(
      `insert into document_templates (id, slug, name_en, name_ne, name_hi, languages, fields_json, layout_json, engine, active, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, true, now())
       on conflict (id) do update set
         slug = excluded.slug, name_en = excluded.name_en, name_ne = excluded.name_ne, name_hi = excluded.name_hi,
         languages = excluded.languages, fields_json = excluded.fields_json, layout_json = excluded.layout_json,
         engine = excluded.engine, active = true, updated_at = now()`,
      [
        templateId,
        slug,
        nameEn,
        clean(body.name_ne, 80) || nameEn,
        clean(body.name_hi, 80) || nameEn,
        clean(body.languages, 20) || "en,ne,hi",
        cleanMultiline(body.fields_json, 4000) || "[]",
        cleanMultiline(body.layout_json, 4000) || "{}",
        clean(body.engine, 40) || "custom",
      ],
    );
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown update" }, { status: 400 });
}
