"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SettingsForm({
  autoPublish,
  slotMinutes,
  workStart,
  workEnd,
  workDays,
}: {
  autoPublish: boolean;
  slotMinutes: number;
  workStart: string;
  workEnd: string;
  workDays: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "settings",
        rashifal_auto_publish: data.get("rashifal_auto_publish") === "on",
        slot_minutes: Number(data.get("slot_minutes")),
        work_start: String(data.get("work_start")),
        work_end: String(data.get("work_end")),
        work_days: String(data.get("work_days")),
      }),
    });
    setMessage(response.ok ? "Settings saved." : "Settings could not be saved.");
    router.refresh();
  }

  return (
    <form className="card grid max-w-xl gap-4 p-6" onSubmit={onSubmit}>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="rashifal_auto_publish" defaultChecked={autoPublish} />
        Publish generated rashifal automatically
      </label>
      <div className="field">
        <label htmlFor="slot_minutes">Slot length in minutes</label>
        <input id="slot_minutes" name="slot_minutes" type="number" min={15} max={180} defaultValue={slotMinutes} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="work_start">Day starts</label>
          <input id="work_start" name="work_start" type="time" defaultValue={workStart} />
        </div>
        <div className="field">
          <label htmlFor="work_end">Day ends</label>
          <input id="work_end" name="work_end" type="time" defaultValue={workEnd} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="work_days">Working days (0 Sunday … 6 Saturday)</label>
        <input id="work_days" name="work_days" defaultValue={workDays} />
      </div>
      {message ? <p className="text-sm">{message}</p> : null}
      <button className="btn btn-primary w-fit" type="submit">
        Save settings
      </button>
    </form>
  );
}
