import { NextResponse } from "next/server";
import { PLACE_COOKIE } from "@/lib/place";
import { isKnownPlace, resolvePlaceId } from "@/lib/places";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!isKnownPlace(body.id)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  const id = resolvePlaceId(body.id);
  const response = NextResponse.json({ ok: true, id });
  response.cookies.set(PLACE_COOKIE, id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}
