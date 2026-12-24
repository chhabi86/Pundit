import { NextResponse } from "next/server";
import { PLACE_COOKIE } from "@/lib/place";
import { PLACES } from "@/lib/places";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!PLACES.some((place) => place.id === body.id)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true, id: body.id });
  response.cookies.set(PLACE_COOKIE, body.id ?? "", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}
