"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type QuestionRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  birth_date: string | null;
  birth_time: string | null;
  birth_place: string | null;
  question: string;
  status: string;
  answer: string | null;
  is_sample: boolean;
  created_at: string;
};

export function QuestionManager({ rows }: { rows: QuestionRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [saved, setSaved] = useState("");

  async function save(id: string, status: string, answer: string) {
    setBusy(id);
    await fetch("/api/admin/questions", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status, answer }),
    });
    setBusy("");
    setSaved(id);
    router.refresh();
  }

  async function remove(id: string) {
    setBusy(id);
    await fetch("/api/admin/questions", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setBusy("");
    router.refresh();
  }

  if (rows.length === 0) return <p className="card p-5">No questions yet.</p>;

  return (
    <div className="grid gap-4">
      {rows.map((row) => (
        <article key={row.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-indigo">{row.name}</h2>
              <p className="text-sm text-muted">
                {row.email || "No email"} · {row.phone || "No phone"} · {row.status}
                {row.is_sample ? " · sample" : ""}
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => remove(row.id)} disabled={busy === row.id}>
              Delete
            </button>
          </div>
          <p className="mt-3 leading-7">{row.question}</p>
          <p className="mt-2 text-sm text-muted">
            Birth: {row.birth_date || "—"} {row.birth_time || ""} {row.birth_place || ""}
          </p>
          <form
            className="mt-4 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              void save(row.id, String(data.get("status")), String(data.get("answer") ?? ""));
            }}
          >
            <div className="field">
              <label htmlFor={`answer-${row.id}`}>Answer</label>
              <textarea id={`answer-${row.id}`} name="answer" defaultValue={row.answer ?? ""} />
            </div>
            <div className="field max-w-xs">
              <label htmlFor={`status-${row.id}`}>Status</label>
              <select id={`status-${row.id}`} name="status" defaultValue={row.status}>
                <option value="new">New</option>
                <option value="answered">Answered</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <button className="btn btn-primary w-fit" type="submit" disabled={busy === row.id}>
                Save
              </button>
              {saved === row.id ? <p className="text-sm text-indigo">Saved.</p> : null}
            </div>
          </form>
        </article>
      ))}
    </div>
  );
}
