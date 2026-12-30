import { NextResponse } from "next/server";
import { getPremiumViewer } from "@/lib/premium";
import { showPremiumPrintSignature } from "@/lib/premium-signature";

export async function GET(request: Request) {
  const viewer = await getPremiumViewer(request);
  return NextResponse.json({
    gating: viewer.gating,
    features: viewer.features,
    unlocked: viewer.unlocked,
    premier: viewer.premier,
    expiresAt: viewer.expiresAt,
    signedPrint: showPremiumPrintSignature(viewer),
  });
}
