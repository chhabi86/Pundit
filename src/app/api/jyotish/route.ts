import { NextResponse } from "next/server";
import { listApprovedJyotish, publicJyotish } from "@/lib/directory";
import { listApprovedListings } from "@/lib/directory-listings";
import { isKnownPlace } from "@/lib/places";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const placeId = url.searchParams.get("place") ?? "";
  const mode = url.searchParams.get("mode") ?? "any";
  if (!isKnownPlace(placeId)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  if (mode !== "in_person" && mode !== "virtual" && mode !== "any") {
    return NextResponse.json({ error: "Unknown visit mode" }, { status: 400 });
  }
  const service = url.searchParams.get("service") ?? "any";
  const result = await listApprovedJyotish(placeId, mode);
  const registered = await listApprovedListings({
    placeId,
    role: "jyotish",
    service,
    query: url.searchParams.get("q") ?? "",
    lang: url.searchParams.get("lang") === "ne" || url.searchParams.get("lang") === "hi" ? (url.searchParams.get("lang") as "ne" | "hi") : "en",
  });
  return NextResponse.json(
    { scope: result.scope, profiles: result.profiles.map(publicJyotish), registered: registered.nearby, virtual: registered.virtual, center: registered.center },
    { headers: { "cache-control": "no-store" } },
  );
}
