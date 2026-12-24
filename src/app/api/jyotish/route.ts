import { NextResponse } from "next/server";
import { listApprovedJyotish, publicJyotish } from "@/lib/directory";
import { PLACES } from "@/lib/places";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const placeId = url.searchParams.get("place") ?? "";
  const mode = url.searchParams.get("mode") ?? "any";
  if (!PLACES.some((place) => place.id === placeId)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  if (mode !== "in_person" && mode !== "virtual" && mode !== "any") {
    return NextResponse.json({ error: "Unknown visit mode" }, { status: 400 });
  }
  const result = await listApprovedJyotish(placeId, mode);
  return NextResponse.json(
    { scope: result.scope, profiles: result.profiles.map(publicJyotish) },
    { headers: { "cache-control": "no-store" } },
  );
}
