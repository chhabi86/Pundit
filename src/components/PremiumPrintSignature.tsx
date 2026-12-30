import React from "react";
import { premiumPrintSignature } from "@/lib/premium-signature";
import type { Lang } from "@/lib/site";

export function PremiumPrintSignature({ lang, show }: { lang: Lang; show: boolean }) {
  if (!show) return null;
  return <p className="premium-print-signature">{premiumPrintSignature(lang)}</p>;
}
