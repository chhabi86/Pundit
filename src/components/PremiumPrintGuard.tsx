"use client";

import { useEffect, useState } from "react";
import { PremiumAccessForm } from "@/components/PremiumAccessForm";
import { messages } from "@/lib/i18n";
import type { PremiumFeature } from "@/lib/premium";
import type { Lang } from "@/lib/site";

export function PremiumPrintGuard({
  lang,
  gating,
  features,
  unlocked,
  signedPrint,
}: {
  lang: Lang;
  gating: boolean;
  features: PremiumFeature[];
  unlocked: boolean;
  signedPrint: boolean;
}) {
  const m = messages(lang);
  const [open, setOpen] = useState(false);
  const pagePrint = gating && features.includes("page_print");
  const locked = pagePrint && !unlocked;

  useEffect(() => {
    document.body.classList.toggle("premium-signed", signedPrint);
    document.body.classList.toggle("premium-print-locked", locked);
    return () => {
      document.body.classList.remove("premium-signed", "premium-print-locked");
    };
  }, [signedPrint, locked]);

  useEffect(() => {
    if (!locked) return;
    const block = (event: Event) => {
      event.preventDefault();
      setOpen(true);
    };
    const original = window.print.bind(window);
    window.print = () => setOpen(true);
    window.addEventListener("beforeprint", block);
    return () => {
      window.print = original;
      window.removeEventListener("beforeprint", block);
    };
  }, [locked]);

  if (!gating) return null;
  return (
    <>
      {locked ? <p className="premium-print-note">{m.premiumPrintNeed}</p> : null}
      {open ? (
        <div className="premium-print-gate">
          <PremiumAccessForm
            lang={lang}
            reason={m.premiumPrintNeed}
            onUnlocked={() => {
              window.location.reload();
            }}
          />
        </div>
      ) : null}
    </>
  );
}
