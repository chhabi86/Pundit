import { NextResponse } from "next/server";
import { isLang, LANG_COOKIE } from "@/lib/site";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { lang?: string };
  if (!isLang(body.lang)) {
    return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true, lang: body.lang });
  response.cookies.set(LANG_COOKIE, body.lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}
