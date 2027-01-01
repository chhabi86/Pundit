"use client";

import { useEffect, useState } from "react";
import { ContentReport } from "@/components/ContentReport";
import { blockProvider, readBlockedProviders, unblockProvider } from "@/lib/blocked-providers";
import type { Lang } from "@/lib/site";

export function ProviderSafety({ listingId, lang, name }: { listingId: string; lang: Lang; name: string }) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const [blocked, setBlocked] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);

  useEffect(() => {
    const sync = () => setBlocked(readBlockedProviders().includes(listingId));
    sync();
    window.addEventListener("mandav-blocked-providers", sync);
    return () => window.removeEventListener("mandav-blocked-providers", sync);
  }, [listingId]);

  if (blocked) {
    return (
      <div className="card p-5">
        <p>{tx(`${name} is hidden on this device.`, `${name} यस यन्त्रमा लुकाइएको छ।`, `${name} इस डिवाइस पर छिपाया गया है।`)}</p>
        <button className="btn mt-3" type="button" onClick={() => unblockProvider(listingId)}>
          {tx("Unblock this provider", "यो प्रदायक अनब्लक गर्नुहोस्", "इस प्रदाता को अनब्लॉक करें")}
        </button>
      </div>
    );
  }

  return (
    <div className="provider-safety flex flex-wrap items-start gap-3">
      <ContentReport lang={lang} targetType="listing" targetId={listingId} listingId={listingId} excerpt={name} />
      <button className="btn btn-ghost" type="button" onClick={() => setConfirmBlock(true)}>
        {tx("Block this provider", "यो प्रदायक ब्लक गर्नुहोस्", "इस प्रदाता को ब्लॉक करें")}
      </button>
      {confirmBlock ? (
        <div className="inline-confirm">
          <p>{tx(`Hide ${name} on this device?`, `${name} यस यन्त्रमा लुकाउने?`, `${name} को इस डिवाइस पर छिपाएँ?`)}</p>
          <div className="inline-confirm-actions">
            <button className="btn btn-primary" type="button" onClick={() => blockProvider(listingId)}>
              {tx("Block", "ब्लक गर्नुहोस्", "ब्लॉक करें")}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setConfirmBlock(false)}>
              {tx("Cancel", "रद्द गर्नुहोस्", "रद्द करें")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function BlockedProfileGate({ listingId, lang, name, children }: { listingId: string; lang: Lang; name: string; children: React.ReactNode }) {
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const sync = () => setBlocked(readBlockedProviders().includes(listingId));
    sync();
    window.addEventListener("mandav-blocked-providers", sync);
    return () => window.removeEventListener("mandav-blocked-providers", sync);
  }, [listingId]);
  if (blocked) return <ProviderSafety listingId={listingId} lang={lang} name={name} />;
  return <>{children}</>;
}
