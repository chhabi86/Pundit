"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

type Chart = {
  calculatedFor: string;
  lagna: { en: string; ne: string };
  lagnaDegree: number;
  moonNakshatra: { en: string; ne: string };
  moonPada: number;
  positions: { name: string; sign: string; house: number; degree: number; retrograde: boolean }[];
  dasha: { mahadasha: { lord: string; start: string; end: string }; antardasha: { lord: string; start: string; end: string } };
};
type Message = { role: "user" | "assistant"; content: string; sources: number[] };
type ChatData = { email: string; birth: { date: string; time: string; placeId: string } | null; chart: Chart | null; messages: Message[] };

const COPY = {
  en: {
    title: "Kundli assistant", lead: "Calculate your kundli and ask questions informed by Jyotih Sara.",
    email: "Email address", sendCode: "Send sign-in code", code: "Six-digit email code", verify: "Sign in",
    sent: "Check your email for a code. It expires in 10 minutes.", signout: "Sign out", signed: "Signed in as",
    date: "Birth date (Gregorian)", time: "Exact local birth time", place: "Birthplace", select: "Choose a birthplace",
    placeNote: "Listed places use fixed coordinates and may represent a city or region rather than your exact birthplace. Check the selection carefully.",
    consent: "I agree to store my email, birth details and chat until I delete them, and to send my questions, chart facts, recent messages and relevant book passages to OpenAI to generate answers.",
    generate: "Generate kundli", change: "Change birth details", resetWarning: "Changing birth details deletes your existing conversation.",
    lagna: "Lagna", nakshatra: "Moon nakshatra", pada: "Pada", planets: "Planetary positions",
    dasha: "Current dasha", house: "house", question: "Your question", send: "Send",
    sources: "Jyotih Sara PDF pages", empty: "Ask a question about your chart or another topic.",
    disclaimer: "AI can make mistakes. Astrology is interpretive, not a substitute for medical, legal, financial or emergency advice.",
    delete: "Delete my chat and account", confirm: "Delete your saved birth details, messages and account on all devices? This cannot be undone.",
    busy: "Please wait…", error: "Something went wrong. Please try again.", premium: "Detailed kundli access is required for chat.",
    access: "Manage kundli access", book: "Ask a Jyotish",
  },
  ne: {
    title: "कुण्डली सहायक", lead: "कुण्डली बनाउनुहोस् र ज्योतिःसारमा आधारित प्रश्न सोध्नुहोस्।",
    email: "इमेल ठेगाना", sendCode: "प्रवेश कोड पठाउनुहोस्", code: "छ अङ्कको इमेल कोड", verify: "प्रवेश गर्नुहोस्",
    sent: "इमेलमा आएको कोड हेर्नुहोस्। यो १० मिनेटमा समाप्त हुन्छ।", signout: "बाहिर निस्कनुहोस्", signed: "प्रवेश गरिएको इमेल",
    date: "जन्म मिति (इस्वी)", time: "जन्मको स्थानीय समय", place: "जन्मस्थान", select: "जन्मस्थान छान्नुहोस्",
    placeNote: "सूचीकृत स्थानको निश्चित निर्देशाङ्क प्रयोग हुन्छ; यो ठ्याक्कै जन्मस्थान नभई सहर वा क्षेत्र हुन सक्छ। ध्यानपूर्वक जाँच्नुहोस्।",
    consent: "मेरो इमेल, जन्म विवरण र कुराकानी नमेटाएसम्म राख्न तथा जवाफका लागि प्रश्न, कुण्डलीका तथ्य, हालको कुराकानी र पुस्तकका सम्बन्धित अंश OpenAI मा पठाउन म सहमत छु।",
    generate: "कुण्डली बनाउनुहोस्", change: "जन्म विवरण बदल्नुहोस्", resetWarning: "जन्म विवरण बदलेमा पुरानो कुराकानी मेटिन्छ।",
    lagna: "लग्न", nakshatra: "जन्म नक्षत्र", pada: "पाद", planets: "ग्रह स्थिति",
    dasha: "हालको दशा", house: "भाव", question: "तपाईंको प्रश्न", send: "पठाउनुहोस्",
    sources: "ज्योतिःसार PDF पृष्ठ", empty: "कुण्डली वा अन्य विषयमा प्रश्न सोध्नुहोस्।",
    disclaimer: "एआईबाट गल्ती हुन सक्छ। ज्योतिष व्याख्या हो, चिकित्सा, कानुनी, आर्थिक वा आपत्कालीन सल्लाहको विकल्प होइन।",
    delete: "कुराकानी र खाता मेटाउनुहोस्", confirm: "सबै उपकरणबाट जन्म विवरण, सन्देश र खाता मेटाउने? यो फिर्ता गर्न सकिँदैन।",
    busy: "कृपया पर्खनुहोस्…", error: "केही समस्या भयो। पुनः प्रयास गर्नुहोस्।", premium: "कुराकानीका लागि विस्तृत कुण्डली पहुँच चाहिन्छ।",
    access: "कुण्डली पहुँच", book: "ज्योतिषलाई सोध्नुहोस्",
  },
  hi: {
    title: "कुंडली सहायक", lead: "अपनी कुंडली बनाएँ और ज्योतिःसार के आधार पर प्रश्न पूछें।",
    email: "ईमेल पता", sendCode: "साइन-इन कोड भेजें", code: "छह अंकों का ईमेल कोड", verify: "साइन इन करें",
    sent: "ईमेल में कोड देखें। यह १० मिनट में समाप्त होगा।", signout: "साइन आउट", signed: "साइन इन ईमेल",
    date: "जन्म तिथि (ग्रेगोरियन)", time: "जन्म का सही स्थानीय समय", place: "जन्मस्थान", select: "जन्मस्थान चुनें",
    placeNote: "सूचीबद्ध स्थानों के निश्चित निर्देशांक हैं; वे आपके सटीक जन्मस्थान के बजाय शहर या क्षेत्र दर्शा सकते हैं। चयन ध्यान से जाँचें।",
    consent: "मैं ईमेल, जन्म विवरण और बातचीत हटाने तक सहेजने और उत्तर बनाने के लिए प्रश्न, कुंडली के तथ्य, हाल की बातचीत और पुस्तक के संबंधित अंश OpenAI को भेजने के लिए सहमत हूँ।",
    generate: "कुंडली बनाएँ", change: "जन्म विवरण बदलें", resetWarning: "जन्म विवरण बदलने पर पुरानी बातचीत मिट जाएगी।",
    lagna: "लग्न", nakshatra: "जन्म नक्षत्र", pada: "पाद", planets: "ग्रह स्थिति",
    dasha: "वर्तमान दशा", house: "भाव", question: "आपका प्रश्न", send: "भेजें",
    sources: "ज्योतिःसार PDF पृष्ठ", empty: "कुंडली या किसी अन्य विषय पर प्रश्न पूछें।",
    disclaimer: "एआई गलतियाँ कर सकता है। ज्योतिष एक व्याख्या है, चिकित्सा, कानूनी, वित्तीय या आपातकालीन सलाह का विकल्प नहीं।",
    delete: "बातचीत और खाता मिटाएँ", confirm: "सभी उपकरणों से जन्म विवरण, संदेश और खाता मिटाएँ? इसे वापस नहीं किया जा सकता।",
    busy: "कृपया प्रतीक्षा करें…", error: "कुछ गलत हुआ। फिर प्रयास करें।", premium: "बातचीत के लिए विस्तृत कुंडली की पहुँच चाहिए।",
    access: "कुंडली पहुँच", book: "ज्योतिषी से पूछें",
  },
} as const;

async function requestJson(path: string, method = "GET", data?: object) {
  const response = await fetch(path, {
    method,
    headers: data ? { "content-type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
  });
  const result = await response.json() as { error?: string } & Record<string, unknown>;
  if (!response.ok) throw Object.assign(new Error(result.error || "Request failed"), { status: response.status });
  return result;
}

export function KundliChat({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [data, setData] = useState<ChatData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [locked, setLocked] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [consent, setConsent] = useState(false);
  const [editing, setEditing] = useState(false);
  const [question, setQuestion] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await requestJson("/api/chat") as unknown as ChatData;
      setData(result);
      setDate(result.birth?.date ?? "");
      setTime(result.birth?.time ?? "");
      setPlaceId(result.birth?.placeId ?? "");
      setLocked(false);
    } catch (caught) {
      const status = (caught as { status?: number }).status;
      if (status === 403) setLocked(true);
      else if (status !== 401) setError(caught instanceof Error ? caught.message : t.error);
    } finally {
      setLoading(false);
    }
  }, [t.error]);
  useEffect(() => { void load(); }, [load]);

  async function run(action: () => Promise<void>, forMessage = false) {
    setBusy(true);
    if (forMessage) setMessageError("");
    else setError("");
    try { await action(); } catch (caught) {
      const message = caught instanceof Error ? caught.message : t.error;
      if (forMessage) setMessageError(message);
      else setError(message);
    }
    finally { setBusy(false); }
  }

  function sendCode(event: FormEvent) {
    event.preventDefault();
    void run(async () => { await requestJson("/api/chat/auth/request", "POST", { email }); setSent(true); });
  }
  function verify(event: FormEvent) {
    event.preventDefault();
    void run(async () => { await requestJson("/api/chat/auth/verify", "POST", { email, code }); setCode(""); await load(); });
  }
  function saveBirth(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await requestJson("/api/chat", "POST", { date, time, placeId, consent });
      setEditing(false);
      await load();
    });
  }
  function sendQuestion(event: FormEvent) {
    event.preventDefault();
    const text = question.trim();
    if (!text || !data) return;
    void run(async () => {
      const result = await requestJson("/api/chat/message", "POST", { question: text, lang }) as { answer: string; sources: number[] };
      setData({ ...data, messages: [...data.messages, { role: "user", content: text, sources: [] }, { role: "assistant", content: result.answer, sources: result.sources }] });
      setQuestion("");
    }, true);
  }
  function signOut() {
    void run(async () => { await requestJson("/api/chat/auth/signout", "POST"); setData(null); setLocked(false); setSent(false); });
  }
  function remove() {
    if (!window.confirm(t.confirm)) return;
    void run(async () => { await requestJson("/api/chat", "DELETE"); setData(null); setLocked(false); setSent(false); });
  }

  if (loading) return <p role="status">{t.busy}</p>;
  return (
    <div className="grid gap-6">
      <p className="hint">{t.disclaimer} <Link href="/book">{t.book}</Link></p>
      {error ? <p role="alert" className="text-red-700">{error}</p> : null}
      {locked ? (
        <div className="card p-6">
          <p>{t.premium} <Link href="/kundli">{t.access}</Link></p>
          <button type="button" className="btn btn-ghost mt-4" disabled={busy} onClick={remove}>{t.delete}</button>
          <button type="button" className="btn btn-ghost mt-4" disabled={busy} onClick={signOut}>{t.signout}</button>
        </div>
      ) : !data ? (
        <div className="card grid max-w-xl gap-4 p-6">
          <form onSubmit={sendCode} className="grid gap-3">
            <label htmlFor="chat-email">{t.email}</label>
            <input id="chat-email" type="email" autoComplete="email" required maxLength={160} value={email} onChange={(event) => { setEmail(event.target.value); setSent(false); }} />
            <button className="btn btn-primary" disabled={busy}>{t.sendCode}</button>
          </form>
          {sent ? <form onSubmit={verify} className="grid gap-3">
            <p>{t.sent}</p><label htmlFor="chat-code">{t.code}</label>
            <input id="chat-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value)} />
            <button className="btn btn-primary" disabled={busy}>{t.verify}</button>
          </form> : null}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <span>{t.signed}: {data.email}</span>
            <button type="button" className="btn btn-ghost" onClick={signOut} disabled={busy}>{t.signout}</button>
            <button type="button" className="btn btn-ghost" onClick={remove} disabled={busy}>{t.delete}</button>
          </div>
          {!data.chart || editing ? (
            <form onSubmit={saveBirth} className="card grid max-w-2xl gap-4 p-6">
              {data.chart ? <p>{t.resetWarning}</p> : null}
              <label htmlFor="chat-date">{t.date}</label>
              <input id="chat-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
              <label htmlFor="chat-time">{t.time}</label>
              <input id="chat-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
              <label htmlFor="chat-place">{t.place}</label>
              <select id="chat-place" value={placeId} onChange={(event) => setPlaceId(event.target.value)} required>
                <option value="">{t.select}</option>
                {PLACES.map((place) => <option key={place.id} value={place.id}>{lang === "en" ? `${place.city}, ${place.country}` : `${place.cityNe}, ${place.countryNe}`}</option>)}
              </select>
              <p className="hint">{t.placeNote}</p>
              <label><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required /> {t.consent}</label>
              <button className="btn btn-primary" disabled={busy}>{t.generate}</button>
              {data.chart ? <button className="btn btn-ghost" type="button" onClick={() => setEditing(false)}>{lang === "en" ? "Cancel" : lang === "ne" ? "रद्द गर्नुहोस्" : "रद्द करें"}</button> : null}
            </form>
          ) : (
            <>
              <section className="card p-6">
                <p>{data.chart.calculatedFor}</p>
                <p>{t.lagna}: {lang === "en" ? data.chart.lagna.en : data.chart.lagna.ne} {data.chart.lagnaDegree.toFixed(2)}°</p>
                <p>{t.nakshatra}: {lang === "en" ? data.chart.moonNakshatra.en : data.chart.moonNakshatra.ne} · {t.pada} {data.chart.moonPada}</p>
                <p>{t.dasha}: {data.chart.dasha.mahadasha.lord} / {data.chart.dasha.antardasha.lord}</p>
                <details><summary>{t.planets}</summary><ul>{data.chart.positions.map((p) => <li key={p.name}>{p.name}: {p.sign} {p.degree.toFixed(2)}°, {t.house} {p.house}{p.retrograde ? " (R)" : ""}</li>)}</ul></details>
                <button type="button" className="btn btn-ghost mt-4" onClick={() => { setConsent(false); setEditing(true); }}>{t.change}</button>
              </section>
              <section className="card grid gap-4 p-6" aria-live="polite">
                {data.messages.length === 0 ? <p>{t.empty}</p> : data.messages.map((message, index) => (
                  <div key={index} className="rounded border p-3">
                    <strong>{message.role === "user" ? t.question : t.title}</strong>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    {message.sources.length ? <p className="hint">{t.sources}: {message.sources.join(", ")}</p> : null}
                  </div>
                ))}
                {busy ? <p role="status">{t.busy}</p> : null}
                {messageError ? <p role="alert" className="text-red-700">{messageError}</p> : null}
                <form onSubmit={sendQuestion} className="grid gap-3">
                  <label htmlFor="chat-question">{t.question}</label>
                  <textarea id="chat-question" required maxLength={2000} value={question} onChange={(event) => setQuestion(event.target.value)} />
                  <button className="btn btn-primary" disabled={busy}>{t.send}</button>
                </form>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
