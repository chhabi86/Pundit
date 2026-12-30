import { NextResponse } from "next/server";
import { mapsApiKey } from "@/lib/maps";

export async function GET() {
  const key = mapsApiKey();
  return NextResponse.json(
    { engine: key ? "google" : "leaflet", key: key || null },
    { headers: { "cache-control": "no-store" } },
  );
}
