import { NextResponse } from "next/server";
import { listApprovedPandits, publicPandit, RITUALS } from "@/lib/pandits";
import { PLACES } from "@/lib/places";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const placeId = url.searchParams.get("place") ?? "";
  const mode = url.searchParams.get("mode") ?? "any";
  const ritual = url.searchParams.get("ritual") ?? "any";
  if (!PLACES.some((place) => place.id === placeId)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  if (mode !== "in_person" && mode !== "virtual" && mode !== "any") {
    return NextResponse.json({ error: "Unknown visit mode" }, { status: 400 });
  }
  if (ritual !== "any" && !RITUALS.includes(ritual as (typeof RITUALS)[number])) {
    return NextResponse.json({ error: "Unknown ritual" }, { status: 400 });
  }
  const result = await listApprovedPandits(placeId, mode, ritual);
  return NextResponse.json(
    { scope: result.scope, profiles: result.profiles.map(publicPandit) },
    { headers: { "cache-control": "no-store" } },
  );
}
