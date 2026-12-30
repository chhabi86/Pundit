import React from "react";
import { premiumPrintSignature } from "@/lib/premium-signature";
import type { Lang } from "@/lib/site";

const PORTRAIT_ALT: Record<Lang, string> = {
  en: "Jyotishi Harisaran Bajgai",
  ne: "ज्योतिषी हरिशरण बजगाई",
  hi: "ज्योतिषी हरिशरण बजगाई",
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
      <img src="/images/jyotishi-harisaran-bajgai.jpg" alt={PORTRAIT_ALT[lang]} width={64} height={64} />
      <span>{premiumPrintSignature(lang)}</span>
    </p>
  );
}
