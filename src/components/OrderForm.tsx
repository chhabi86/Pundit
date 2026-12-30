"use client";

import { useState } from "react";
import type { Lang } from "@/lib/site";

export function OrderForm({
  lang,
  listingId,
  offeringId,
  pujaId,
  actionLabel,
}: {
  lang: Lang;
  listingId: string;
  offeringId?: string;
  pujaId?: string;
  actionLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const hi = lang === "hi";
  const ne = lang === "ne";

  if (done) return <p role="status">{hi ? "अनुरोध भेज दिया गया।" : ne ? "अनुरोध पठाइयो।" : "Request sent."}</p>;
  if (!open) return <button className="btn btn-primary w-fit" type="button" onClick={() => setOpen(true)}>{actionLabel}</button>;

  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void fetch("/api/forms/order", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            listing_id: listingId,
            offering_id: offeringId ?? "",
            puja_id: pujaId ?? "",
            name: String(data.get("name") ?? ""),
            email: String(data.get("email") ?? ""),
            phone: String(data.get("phone") ?? ""),
            quantity: String(data.get("quantity") ?? ""),
            needed_on: String(data.get("needed_on") ?? ""),
            note: String(data.get("note") ?? ""),
            company_website: String(data.get("company_website") ?? ""),
            lang,
          }),
        }).then(async (response) => {
          const payload = (await response.json().catch(() => ({}))) as { error?: string };
          if (!response.ok) setError(payload.error || "Could not send");
          else setDone(true);
        });
      }}
    >
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <input name="name" required placeholder={hi ? "नाम" : ne ? "नाम" : "Name"} />
      <input name="email" type="email" placeholder={hi ? "ईमेल" : ne ? "इमेल" : "Email"} />
      <input name="phone" placeholder={hi ? "फ़ोन" : ne ? "फोन" : "Phone"} />
      <input name="quantity" placeholder={hi ? "मात्रा" : ne ? "मात्रा" : "Quantity"} />
      <input name="needed_on" type="date" />
      <textarea name="note" placeholder={hi ? "टिप्पणी" : ne ? "टिप्पणी" : "Note"} />
      <button className="btn btn-primary w-fit" type="submit">{hi ? "भेजें" : ne ? "पठाउनुहोस्" : "Send request"}</button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}
