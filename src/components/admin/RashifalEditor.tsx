"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RASHIS } from "@/lib/rashis";

type Entry = {
  rashi: string;
  body_en: string;
  body_ne: string;
  basis_en?: string | null;
  basis_ne?: string | null;
  namakshar?: string | null;
};

export function RashifalEditor({
  day,
  status,
  source,
  entries,
}: {
  day: string;
  status: string;
  source: string;
  entries: Entry[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState(entries);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setMessage("");
    const response = await fetch("/api/admin/rashifal", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day, action, ...extra }),
    });
    if (!response.ok) {
      setMessage("The rashifal could not be updated.");
      return;
    }
    setMessage("Saved.");
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => act("save", { entries: draft })}>
          Save edits
        </button>
        {status === "published" ? (
          <button type="button" className="btn btn-ghost" onClick={() => act("unpublish")}>
            Unpublish
          </button>
        ) : (
          <button type="button" className="btn btn-gold" onClick={() => act("publish")}>
            Publish
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => act("regenerate")}>
          Regenerate from calculated transits
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">
        {day} · {status} · {source}
      </p>
      {message ? <p className="mt-2 text-sm">{message}</p> : null}
      <div className="mt-6 grid gap-4">
        {draft.map((entry, index) => {
          const rashi = RASHIS.find((item) => item.id === entry.rashi);
          return (
            <article key={entry.rashi} className="card grid gap-3 p-5">
              <h2 className="font-serif text-2xl text-indigo">
                {rashi?.roman} · {rashi?.ne} · {rashi?.en}
              </h2>
              {entry.namakshar ? <p className="text-sm text-muted">Namakshar: {entry.namakshar}</p> : null}
              {entry.basis_en ? <p className="text-sm leading-6 text-muted">{entry.basis_en}</p> : null}
              <div className="field">
                <label htmlFor={`en-${entry.rashi}`}>English</label>
                <textarea
                  id={`en-${entry.rashi}`}
                  value={entry.body_en}
                  onChange={(event) => {
                    const next = [...draft];
                    next[index] = { ...entry, body_en: event.target.value };
                    setDraft(next);
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor={`ne-${entry.rashi}`}>Nepali</label>
                <textarea
                  id={`ne-${entry.rashi}`}
                  value={entry.body_ne}
                  onChange={(event) => {
                    const next = [...draft];
                    next[index] = { ...entry, body_ne: event.target.value };
                    setDraft(next);
                  }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
