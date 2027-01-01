"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/lib/site";

const REASONS = {
  en: [
    ["objectionable", "Objectionable content"],
    ["abuse", "Abusive or harmful"],
    ["spam", "Spam or misleading"],
    ["other", "Other"],
  ],
  ne: [
    ["objectionable", "आपत्तिको विषयवस्तु"],
    ["abuse", "अपमानजनक वा हानिकारक"],
    ["spam", "स्प्याम वा भ्रामक"],
    ["other", "अन्य"],
  ],
  hi: [
    ["objectionable", "आपत्तिजनक सामग्री"],
    ["abuse", "अपमानजनक या हानिकारक"],
    ["spam", "स्पैम या भ्रामक"],
    ["other", "अन्य"],
  ],
} as const;

export function ContentReport({
  lang,
  targetType,
  targetId,
  listingId,
  excerpt,
}: {
  lang: Lang;
  targetType: string;
  targetId: string;
  listingId?: string;
  excerpt?: string;
}) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("objectionable");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!open) return;
    formRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ targetType, targetId, listingId, reason, note, excerpt, lang }),
    });
    setBusy(false);
    setStatus(response.ok
      ? tx("Thanks, we'll review within 24 hours", "धन्यवाद, हामी २४ घण्टाभित्र समीक्षा गर्छौं", "धन्यवाद, हम २४ घंटे में समीक्षा करेंगे")
      : tx("The report could not be sent.", "उजुरी पठाउन सकिएन।", "रिपोर्ट नहीं भेजी जा सकी।"));
    if (response.ok) {
      setOpen(false);
      setNote("");
    }
  }

  return (
    <div className="content-report">
      <button className="btn btn-ghost" type="button" onClick={() => { setStatus(""); setOpen((value) => !value); }}>
        {tx("Report", "उजुरी", "रिपोर्ट")}
      </button>
      {open ? (
        <form ref={formRef} className="content-report-form" onSubmit={(event) => void submit(event)}>
          <label>
            <span>{tx("Reason", "कारण", "कारण")}</span>
            <select value={reason} onChange={(event) => setReason(event.target.value)}>
              {REASONS[lang].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>
            <span>{tx("Note (optional)", "टिप्पणी (ऐच्छिक)", "टिप्पणी (वैकल्पिक)")}</span>
            <textarea maxLength={500} rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <button className="btn btn-primary w-fit" type="submit" disabled={busy}>
            {tx("Send report", "उजुरी पठाउनुहोस्", "रिपोर्ट भेजें")}
          </button>
        </form>
      ) : null}
      {status ? <p className="content-report-status" role="status">{status}</p> : null}
    </div>
  );
}
