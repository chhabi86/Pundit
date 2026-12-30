import { NextResponse } from "next/server";
import { listApprovedListings } from "@/lib/directory-listings";
import { searchLiveTemples } from "@/lib/osm-temples";
import { isKnownPlace } from "@/lib/places";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const placeId = url.searchParams.get("place") ?? "";
  const query = url.searchParams.get("q") ?? "";
  if (!isKnownPlace(placeId)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "place-search", 80)) {
    return NextResponse.json({ error: "Too many searches" }, { status: 429 });
  }
  await recordSubmission(ipHash, "place-search");
  const result = await searchLiveTemples(placeId, query);
  const registered = await listApprovedListings({
    placeId,
    role: "temple",
    query,
    lang: url.searchParams.get("lang") === "ne" || url.searchParams.get("lang") === "hi" ? (url.searchParams.get("lang") as "ne" | "hi") : "en",
  });
  return NextResponse.json(
    { scope: result.temples.length > 0 ? "nearby" : "none", source: result.source, label: result.label, temples: result.temples, registered: registered.nearby, virtual: registered.virtual, center: registered.center },
    { headers: { "cache-control": "no-store" } },
  );
}
