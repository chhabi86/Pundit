import { NextResponse } from "next/server";
import { slotsForDate, slotsForPandit } from "@/lib/slots";
import { isDate } from "@/lib/validate";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? "";
  const jyotishId = url.searchParams.get("jyotish") ?? "";
  const panditId = url.searchParams.get("pandit") ?? "";
  if (!isDate(date)) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  const slots = panditId ? await slotsForPandit(date, panditId) : await slotsForDate(date, jyotishId || undefined);
  return NextResponse.json({ slots }, { headers: { "cache-control": "no-store" } });
}
