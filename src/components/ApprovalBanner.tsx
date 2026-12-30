import React from "react";
import { premiumPrintSignature } from "@/lib/premium-signature";
import type { Lang } from "@/lib/site";

export function ApprovalBanner({
  lang,
  placement,
}: {
  lang: Lang;
  placement: "footer" | "results" | "print";
}) {
  return (
    <p className={`approval-banner approval-banner-${placement}`} role="note">
      {premiumPrintSignature(lang)}
    </p>
  );
}
