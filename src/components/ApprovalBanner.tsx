import React from "react";
import { premiumPrintSignature } from "@/lib/premium-signature";
import type { Lang } from "@/lib/site";

const PORTRAIT_ALT: Record<Lang, string> = {
  en: "Jyotishi Hari Sharma",
  ne: "ज्योतिषी हरि शर्मा",
  hi: "ज्योतिषी हरि शर्मा",
};

export function ApprovalBanner({
  lang,
  placement,
}: {
  lang: Lang;
  placement: "footer" | "results" | "print";
}) {
  return (
    <p className={`approval-banner approval-banner-${placement}`} role="note">
      <img src="/images/jyotishi-hari-sharma.jpg" alt={PORTRAIT_ALT[lang]} width={64} height={64} />
      <span>{premiumPrintSignature(lang)}</span>
    </p>
  );
}
