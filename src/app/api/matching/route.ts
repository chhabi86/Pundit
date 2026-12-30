import { NextResponse } from "next/server";
import { birthPlaceFromId } from "@/lib/birth-place";
import { matchCharts, type BirthMoment } from "@/lib/jyotish/matching";
import { featureGated, getPremiumViewer } from "@/lib/premium";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { isDate, isTime } from "@/lib/validate";

function moment(value: unknown): BirthMoment | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const date = typeof row.date === "string" ? row.date : "";
  const time = typeof row.time === "string" && row.time ? row.time : "12:00";
  const fromPlace = typeof row.placeId === "string" ? birthPlaceFromId(row.placeId, date, time) : null;
  const offset = fromPlace?.utcOffsetMinutes ?? (typeof row.utcOffsetMinutes === "number" ? row.utcOffsetMinutes : Number(row.utcOffsetMinutes));
  if (!isDate(date) || !isTime(time) || !Number.isFinite(offset)) return null;
  return { date, time, utcOffsetMinutes: offset };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const groom = moment(body.groom);
  const bride = moment(body.bride);
  if (!groom || !bride) return NextResponse.json({ error: "Invalid birth details" }, { status: 400 });
  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "matching", 30)) {
    return NextResponse.json({ error: "Too many matching requests" }, { status: 429 });
  }
  try {
    const result = matchCharts(groom, bride);
    await recordSubmission(ipHash, "matching");
    const viewer = await getPremiumViewer(request);
    if (featureGated(viewer, "guna_detail") && !viewer.unlocked) {
      return NextResponse.json({
        ...result,
        parts: [],
        explanationEn: "",
        explanationNe: "",
        remedyEn: null,
        remedyNe: null,
        detailLocked: true,
      });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "The matching could not be calculated" }, { status: 400 });
  }
}
