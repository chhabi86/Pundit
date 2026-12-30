import { NextResponse } from "next/server";
import { birthPlaceFromId } from "@/lib/birth-place";
import { computeKundli } from "@/lib/jyotish/chart";
import { featureGated, getPremiumViewer } from "@/lib/premium";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { isDate, isTime } from "@/lib/validate";

function num(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const date = typeof body.date === "string" ? body.date : "";
  const time = typeof body.time === "string" ? body.time : "";
  const fromPlace = typeof body.placeId === "string" ? birthPlaceFromId(body.placeId, date, time) : null;
  const latitude = fromPlace?.latitude ?? num(body.latitude);
  const longitude = fromPlace?.longitude ?? num(body.longitude);
  const utcOffsetMinutes = fromPlace?.utcOffsetMinutes ?? num(body.utcOffsetMinutes);
  if (
    !isDate(date) ||
    !isTime(time) ||
    latitude === null ||
    longitude === null ||
    utcOffsetMinutes === null ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    utcOffsetMinutes < -14 * 60 ||
    utcOffsetMinutes > 14 * 60
  ) {
    return NextResponse.json({ error: "Invalid birth details" }, { status: 400 });
  }
  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "kundli", 30)) {
    return NextResponse.json({ error: "Too many chart requests" }, { status: 429 });
  }
  try {
    const chart = computeKundli({ date, time, latitude, longitude, utcOffsetMinutes, place: fromPlace?.place });
    await recordSubmission(ipHash, "kundli");
    const viewer = await getPremiumViewer(request);
    if (featureGated(viewer, "kundli_detail") && !viewer.unlocked) {
      return NextResponse.json({
        ...chart,
        saral: null,
        positions: [],
        dasha: null,
        lagnaTable: [],
        lagnaWorking: null,
        detailLocked: true,
        calculatedFor: fromPlace?.label ?? null,
      });
    }
    return NextResponse.json({ ...chart, calculatedFor: fromPlace?.label ?? null });
  } catch {
    return NextResponse.json({ error: "The chart could not be calculated" }, { status: 400 });
  }
}
