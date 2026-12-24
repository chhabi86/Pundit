import { NextResponse } from "next/server";
import { isKnownPlace } from "@/lib/places";
import { searchTemples } from "@/lib/temples";

export async function GET(request: Request) {
  const placeId = new URL(request.url).searchParams.get("place") ?? "";
  if (!isKnownPlace(placeId)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  const result = await searchTemples(placeId);
  return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
}
