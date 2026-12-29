import { NextResponse } from "next/server";
import { PLACE_COOKIE } from "@/lib/place";
import { nearestPlace } from "@/lib/places";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { latitude?: unknown; longitude?: unknown };
  const latitude = typeof body.latitude === "number" ? body.latitude : Number(body.latitude);
  const longitude = typeof body.longitude === "number" ? body.longitude : Number(body.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }
  const place = nearestPlace(latitude, longitude);
  const response = NextResponse.json({ ok: true, id: place.id });
  response.cookies.set(PLACE_COOKIE, place.id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}
