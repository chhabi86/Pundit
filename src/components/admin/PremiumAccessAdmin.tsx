"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PremiumFeature } from "@/lib/premium";

const LABELS: Record<PremiumFeature, string> = {
  kundli_print: "Print or download the Kundli",
  cheena_print: "Print or download the Cheena",
  kundli_detail: "Detailed Kundli view",
  guna_detail: "Detailed Guna Milan results",
  page_print: "Print or PDF of any page",
};

export function PremiumAccessAdmin({
  gating,
  features,
  users,
  phones,
  emails,
  requests,
}: {
  gating: boolean;
  features: PremiumFeature[];
  users: { id: string; contact: string; contact_kind: string; note: string }[];
  phones: { id: string; phone: string; purpose: string; status: string; delivery_code: string | null; created_at: string }[];
  emails: { id: string; contact: string; purpose: string; delivery_code: string | null; created_at: string }[];
  requests: { id: string; name: string; contact: string; contact_kind: string; note: string; status: string; hold_note: string; held_at: string | null; decided_by: string; created_at: string }[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<PremiumFeature[]>(features);

  async function saveGating(nextGating: boolean) {
    const response = await fetch("/api/admin/premium", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "gating", premium_gating: nextGating, features: selected }),
    });
    setMessage(response.ok ? "Premium settings saved." : "Premium settings could not be saved.");
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <section className="card grid gap-3 p-5">
        <h2 className="font-serif text-2xl text-indigo">Premium gating</h2>
        <p className="text-muted">Off means every visitor sees and prints every page, with no access prompt.</p>
        <p>Current state: {gating ? "On" : "Off"}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" type="button" onClick={() => void saveGating(true)}>Turn on</button>
          <button className="btn" type="button" onClick={() => void saveGating(false)}>Turn off</button>
        </div>
      </section>

      <section className="card grid gap-3 p-5">
        <h2 className="font-serif text-2xl text-indigo">Premium features</h2>
        {Object.entries(LABELS).map(([id, label]) => (
          <label key={id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selected.includes(id as PremiumFeature)}
              onChange={(event) => {
                const feature = id as PremiumFeature;
                setSelected((current) => (event.target.checked ? [...current, feature] : current.filter((item) => item !== feature)));
              }}
            />
            {label}
          </label>
        ))}
        <button className="btn btn-primary w-fit" type="button" onClick={() => void saveGating(gating)}>Save feature list</button>
      </section>

      <section className="card grid gap-3 p-5">
        <h2 className="font-serif text-2xl text-indigo">Premier users</h2>
        <form
          className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void fetch("/api/admin/premium", {
              method: "PATCH",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                kind: "premier-add",
                contact: String(data.get("contact") ?? ""),
                note: String(data.get("note") ?? ""),
              }),
            }).then(() => {
              event.currentTarget.reset();
              router.refresh();
            });
          }}
        >
          <input name="contact" placeholder="Email or phone" required />
          <input name="note" placeholder="Note" />
          <button className="btn btn-primary" type="submit">Add Premier</button>
        </form>
        <ul className="grid gap-2">
          {users.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2">
              <span>{user.contact} · {user.contact_kind}{user.note ? ` · ${user.note}` : ""}</span>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  void fetch("/api/admin/premium", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ kind: "premier-remove", id: user.id }),
                  }).then(() => router.refresh());
                }}
              >
                Revoke
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card grid gap-3 p-5">
        <h2 className="font-serif text-2xl text-indigo">Premier access requests</h2>
        {requests.length === 0 ? <p className="text-muted">No Premier access requests.</p> : null}
        <ul className="grid gap-2">
          {requests.map((row) => (
            <li key={row.id} className="border-b border-line py-2">
              <p>{row.name || "No name"} · {row.contact} · {row.contact_kind} · {row.status}</p>
              {row.note ? <p className="text-sm">{row.note}</p> : null}
              {row.held_at ? <p className="text-sm">Held by auto-review: {row.hold_note}</p> : null}
              {row.status === "rejected" && row.hold_note ? <p className="text-sm">Rejected: {row.hold_note}</p> : null}
              {row.decided_by ? <p className="text-xs text-muted">Decided by {row.decided_by === "auto-review" ? "auto-review" : "owner"}</p> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="card grid gap-3 p-5">
        <h2 className="font-serif text-2xl text-indigo">Phone code requests</h2>
        {phones.length === 0 ? <p className="text-muted">No phone requests.</p> : null}
        <ul className="grid gap-2">
          {phones.map((row) => (
            <li key={row.id} className="border-b border-line py-2">
              <p>{row.phone} · {row.purpose} · {row.status}</p>
              <p>Code to send: {row.delivery_code ?? "already used or expired"}</p>
              {row.status === "new" ? (
                <button
                  className="btn mt-2"
                  type="button"
                  onClick={() => {
                    void fetch("/api/admin/premium", {
                      method: "PATCH",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ kind: "phone-sent", id: row.id }),
                    }).then(() => router.refresh());
                  }}
                >
                  Mark sent
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="card grid gap-3 p-5">
        <h2 className="font-serif text-2xl text-indigo">Email codes waiting for the Worker</h2>
        {emails.length === 0 ? <p className="text-muted">No email codes waiting.</p> : null}
        <ul className="grid gap-2">
          {emails.map((row) => (
            <li key={row.id} className="border-b border-line py-2">
              {row.contact} · {row.purpose} · {row.delivery_code ?? "sent"}
            </li>
          ))}
        </ul>
      </section>
      {message ? <p role="status">{message}</p> : null}
    </div>
  );
}
