import { NextResponse } from "next/server";
import { slotsForDate } from "@/lib/slots";
import { isDate } from "@/lib/validate";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";
  if (!isDate(date)) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  const slots = await slotsForDate(date);
  return NextResponse.json({ slots }, { headers: { "cache-control": "no-store" } });
}
