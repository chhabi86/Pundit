import { NextResponse } from "next/server";
import { mapsApiKey } from "@/lib/maps";

function browserRequest(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return site === "same-origin" || site === "none";
}

export async function GET(request: Request) {
  if (!browserRequest(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
  }
  const key = mapsApiKey();
  if (!key) return new NextResponse("", { status: 404, headers: { "cache-control": "no-store" } });
  const upstream = await fetch(`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`, {
    headers: { accept: "application/javascript" },
    cache: "no-store",
  });
  if (!upstream.ok) return new NextResponse("", { status: 502, headers: { "cache-control": "no-store" } });
  return new NextResponse(await upstream.text(), {
    headers: {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
