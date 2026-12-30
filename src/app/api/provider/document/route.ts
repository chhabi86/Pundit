import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getProviderSession } from "@/lib/provider";
import { renderProviderDocument, type DocTemplate } from "@/lib/provider-docs";
import { isLang, type Lang } from "@/lib/site";

export async function POST(request: Request) {
  const session = await getProviderSession(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const slug = typeof body.slug === "string" ? body.slug : "";
  const lang: Lang = typeof body.lang === "string" && isLang(body.lang) ? body.lang : "en";
  const values = body.values && typeof body.values === "object" ? (body.values as Record<string, string>) : {};
  const rows = await sql<DocTemplate>("select id, slug, name_en, name_ne, name_hi, languages, fields_json, layout_json, engine, active from document_templates where slug = $1 and active = true", [slug]);
  if (!rows[0]) return NextResponse.json({ error: "Template not found" }, { status: 404 });
  const doc = renderProviderDocument({ template: rows[0], values, lang, providerName: session.listing.full_name });
  return NextResponse.json({ ok: true, ...doc });
}
