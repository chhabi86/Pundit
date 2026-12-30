import { NextResponse } from "next/server";
import { listApprovedPandits, publicPandit, RITUALS } from "@/lib/pandits";
import { listApprovedListings } from "@/lib/directory-listings";
import { RITUAL_OPTIONS } from "@/lib/directory-options";
import { isKnownPlace } from "@/lib/places";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const placeId = url.searchParams.get("place") ?? "";
  const mode = url.searchParams.get("mode") ?? "any";
  const ritual = url.searchParams.get("ritual") ?? "any";
  if (!isKnownPlace(placeId)) {
    return NextResponse.json({ error: "Unknown place" }, { status: 400 });
  }
  if (mode !== "in_person" && mode !== "virtual" && mode !== "any") {
    return NextResponse.json({ error: "Unknown visit mode" }, { status: 400 });
  }
  const knownRitual = ritual === "any" || ritual === "other" || RITUALS.includes(ritual as (typeof RITUALS)[number]) || RITUAL_OPTIONS.some((item) => item[0] === ritual);
  if (!knownRitual) {
    return NextResponse.json({ error: "Unknown ritual" }, { status: 400 });
  }
  const legacyRitual = ritual === "bratabandha" ? "bratabandha" : ritual === "bibaha" ? "wedding" : ritual === "griha-pravesh" ? "griha-pravesh" : ritual === "shraddha" ? "shraddha" : ritual === "satyanarayan" ? "satyanarayan" : RITUALS.includes(ritual as (typeof RITUALS)[number]) ? ritual : "any";
  const result = await listApprovedPandits(placeId, mode, legacyRitual);
  const registered = await listApprovedListings({
    placeId,
    role: "pandit",
    ritual,
    query: url.searchParams.get("q") ?? "",
    lang: url.searchParams.get("lang") === "ne" || url.searchParams.get("lang") === "hi" ? (url.searchParams.get("lang") as "ne" | "hi") : "en",
  });
  return NextResponse.json(
    { scope: result.scope, profiles: result.profiles.map(publicPandit), registered: registered.nearby, virtual: registered.virtual, center: registered.center },
    { headers: { "cache-control": "no-store" } },
  );
}
