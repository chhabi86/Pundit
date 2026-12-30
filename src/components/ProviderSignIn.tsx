"use client";

import { useState } from "react";
import type { Lang } from "@/lib/site";

export function ProviderSignIn({ lang }: { lang: Lang }) {
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [registerLink, setRegisterLink] = useState(false);
  const ne = lang === "ne";
  const hi = lang === "hi";

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/provider/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contact, lang, company_website: String(data.get("company_website") ?? "") }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; channel?: string; sent?: boolean; register?: string };
    setRegisterLink(Boolean(payload.register));
    if (!response.ok || payload.sent !== true) {
      setSent(false);
      setMessage(payload.error || (hi ? "कोड नहीं भेजा गया।" : ne ? "कोड पठाइएन।" : "No code was sent."));
      return;
    }
    setSent(true);
    setMessage(payload.channel === "phone"
      ? (hi ? "कोड जल्द भेजा जाएगा।" : ne ? "कोड चाँडै पठाइनेछ।" : "The code will be sent shortly.")
      : (hi ? "कोड के लिए ईमेल देखें।" : ne ? "कोडका लागि इमेल हेर्नुहोस्।" : "Check your email for the code."));
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/provider/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contact, code, lang, company_website: String(data.get("company_website") ?? "") }),
    });
    if (!response.ok) {
      setMessage(hi ? "कोड मेल नहीं खाया।" : ne ? "कोड मिलेन।" : "That code did not match.");
      return;
    }
    window.location.reload();
  }

  return (
    <div className="card grid max-w-xl gap-4 p-6">
      <h1 className="font-serif text-4xl text-indigo">{hi ? "प्रदाता प्रवेश" : ne ? "प्रदायक प्रवेश" : "Provider sign-in"}</h1>
      <p>{hi ? "पंजीकृत ईमेल या फ़ोन लिखें।" : ne ? "दर्ता भएको इमेल वा फोन लेख्नुहोस्।" : "Enter the email or phone you registered with."}</p>
      <p className="text-sm text-muted">{hi ? "ईमेल सबसे तेज़ है। फ़ोन कोड आने में अधिक समय लग सकता है।" : ne ? "इमेल सबैभन्दा छिटो हुन्छ। फोन कोड आउन बढी समय लाग्न सक्छ।" : "Email is fastest. Phone codes may take longer."}</p>
      <form className="grid gap-3" onSubmit={send}>
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <div className="field">
          <label htmlFor="provider_contact">{hi ? "ईमेल या फ़ोन" : ne ? "इमेल वा फोन" : "Email or phone"}</label>
          <input id="provider_contact" value={contact} onChange={(event) => setContact(event.target.value)} required />
        </div>
        <button className="btn btn-primary w-fit" type="submit">{hi ? "कोड भेजें" : ne ? "कोड पठाउनुहोस्" : "Send code"}</button>
      </form>
      {sent ? (
        <form className="grid gap-3" onSubmit={verify}>
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
          <div className="field">
            <label htmlFor="provider_code">{hi ? "कोड" : ne ? "कोड" : "Code"}</label>
            <input id="provider_code" value={code} onChange={(event) => setCode(event.target.value)} required />
          </div>
          <button className="btn btn-primary w-fit" type="submit">{hi ? "प्रवेश" : ne ? "प्रवेश" : "Sign in"}</button>
        </form>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
      {registerLink ? <p><a className="btn btn-ghost w-fit" href="/register">{hi ? "पंजीकरण करें" : ne ? "दर्ता गर्नुहोस्" : "Register"}</a></p> : null}
    </div>
  );
}
