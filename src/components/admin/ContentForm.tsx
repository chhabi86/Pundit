"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SiteProfile } from "@/lib/profile";

export function ContentForm({ profile }: { profile: SiteProfile }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "profile", ...data }),
    });
    setMessage(response.ok ? "Site content saved. Sample notice is cleared after a save." : "Content could not be saved.");
    router.refresh();
  }

  async function clearSamples() {
    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "clear-samples" }),
    });
    setMessage(response.ok ? "Sample questions and appointments removed." : "Sample rows could not be removed.");
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <form className="card grid gap-4 p-6" onSubmit={onSubmit}>
        {(
          [
            ["astrologer_name", "Astrologer name", profile.astrologer_name],
            ["tagline_en", "Tagline, English", profile.tagline_en],
            ["tagline_ne", "Tagline, Nepali", profile.tagline_ne],
            ["phone", "Phone", profile.phone],
            ["email", "Email", profile.email],
            ["address_en", "Address, English", profile.address_en],
            ["address_ne", "Address, Nepali", profile.address_ne],
            ["hours_en", "Hours, English", profile.hours_en],
            ["hours_ne", "Hours, Nepali", profile.hours_ne],
          ] as const
        ).map(([name, label, value]) => (
          <div className="field" key={name}>
            <label htmlFor={name}>{label}</label>
            <input id={name} name={name} defaultValue={value} />
          </div>
        ))}
        <div className="field">
          <label htmlFor="about_en">About, English</label>
          <textarea id="about_en" name="about_en" defaultValue={profile.about_en} />
        </div>
        <div className="field">
          <label htmlFor="about_ne">About, Nepali</label>
          <textarea id="about_ne" name="about_ne" defaultValue={profile.about_ne} />
        </div>
        <button className="btn btn-primary w-fit" type="submit">
          Save site content
        </button>
      </form>
      <div className="card p-6">
        <h2 className="font-serif text-2xl text-indigo">Sample records</h2>
        <p className="mt-2 text-muted">Remove the seeded sample questions and appointments. Site text is replaced by saving the form above.</p>
        <button type="button" className="btn btn-ghost mt-4" onClick={() => clearSamples()}>
          Remove sample questions and appointments
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </div>
  );
}
