"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { ChatMarkdown } from "@/components/ChatMarkdown";
import { ContentReport } from "@/components/ContentReport";
import { readChatJson } from "@/lib/chat-http";
import { KUNDLI_CHAT_HANDOFF_EVENT, readKundliChatBirth, sameKundliChatBirth } from "@/lib/kundli-chat-handoff";
import { neDigits } from "@/lib/jyotish/sambat";
import { PLACES, placeLabel } from "@/lib/places";
import type { Lang } from "@/lib/site";

type Message = { role: "user" | "assistant"; content: string; sources: number[] };
type ChatData = {
  email: string;
  birth: { date: string; time: string; placeId: string } | null;
  chart: { calculatedFor: string; lagna: { en: string; ne: string }; moonNakshatra: { en: string; ne: string }; moonPada: number } | null;
  messages: Message[];
};

const COPY = {
  en: {
    open: "Open kundali chat",
    ask: "Ask Jotish",
    close: "Close chat",
    title: "Kundali chat",
    lead: "Ask about the kundali calculated for your birth details.",
    starters: ["What is my lagna?", "Which dasha am I in now?", "What is my Moon nakshatra?"],
    email: "Email address",
    sendCode: "Send sign-in code",
    code: "Six-digit email code",
    verify: "Sign in",
    sent: "Check your email for a code. It expires in 10 minutes.",
    date: "Birth date",
    time: "Birth time",
    place: "Birthplace",
    select: "Choose a birthplace",
    consent: "I agree to store my email, birth details, and chat until I delete them, and to send my question, kundali facts, and recent messages to OpenAI or Grok to write the answer. If the first service cannot answer, the same details may be sent to the other service.",
    save: "Use this kundali",
    question: "Your question",
    send: "Send",
    empty: "Choose a question or ask your own.",
    signout: "Sign out",
    deleteAccount: "Delete my account",
    deleteConfirm: "Delete your chat account, birth details, and messages? This cannot be undone.",
    terms: "Terms of Use",
    startOver: "Use a different email",
    busy: "Please wait…",
    error: "Something went wrong. Please try again.",
    unavailable: "The chat service is temporarily unavailable. Please try again.",
    timeout: "The answer took too long. Please try again.",
    premium: "Detailed kundali access is required for chat.",
  },
  ne: {
    open: "कुण्डली कुराकानी खोल्नुहोस्",
    ask: "ज्योतिषीलाई सोध्नुहोस्",
    close: "कुराकानी बन्द गर्नुहोस्",
    title: "कुण्डली कुराकानी",
    lead: "आफ्नो जन्म विवरणबाट बनेको कुण्डलीबारे सोध्नुहोस्।",
    starters: ["मेरो लग्न के हो?", "अहिले कुन दशा चलिरहेको छ?", "मेरो चन्द्र नक्षत्र के हो?"],
    email: "इमेल ठेगाना",
    sendCode: "प्रवेश कोड पठाउनुहोस्",
    code: "छ अङ्कको इमेल कोड",
    verify: "प्रवेश गर्नुहोस्",
    sent: "इमेलमा आएको कोड हेर्नुहोस्। यो १० मिनेटमा समाप्त हुन्छ।",
    date: "जन्म मिति",
    time: "जन्म समय",
    place: "जन्मस्थान",
    select: "जन्मस्थान छान्नुहोस्",
    consent: "मेरो इमेल, जन्म विवरण र कुराकानी नमेटाएसम्म राख्न तथा जवाफका लागि प्रश्न, कुण्डलीका तथ्य र हालका सन्देश OpenAI वा Grok मा पठाउन म सहमत छु। पहिलो सेवाले जवाफ दिन नसके उही विवरण अर्को सेवामा पनि पठाइन सक्छ।",
    save: "यो कुण्डली प्रयोग गर्नुहोस्",
    question: "तपाईंको प्रश्न",
    send: "पठाउनुहोस्",
    empty: "प्रश्न छान्नुहोस् वा आफैं सोध्नुहोस्।",
    signout: "बाहिर निस्कनुहोस्",
    deleteAccount: "खाता मेटाउनुहोस्",
    deleteConfirm: "कुराकानी खाता, जन्म विवरण र सन्देश मेटाउने? यो फिर्ता हुँदैन।",
    terms: "प्रयोगका सर्त",
    startOver: "अर्को इमेल प्रयोग गर्नुहोस्",
    busy: "कृपया पर्खनुहोस्…",
    error: "केही समस्या भयो। पुनः प्रयास गर्नुहोस्।",
    unavailable: "कुराकानी सेवा अहिले उपलब्ध छैन। पुनः प्रयास गर्नुहोस्।",
    timeout: "जवाफ आउन धेरै समय लाग्यो। पुनः प्रयास गर्नुहोस्।",
    premium: "कुराकानीका लागि विस्तृत कुण्डली पहुँच चाहिन्छ।",
  },
  hi: {
    open: "कुंडली बातचीत खोलें",
    ask: "ज्योतिषी से पूछें",
    close: "बातचीत बंद करें",
    title: "कुंडली बातचीत",
    lead: "अपने जन्म विवरण से बनी कुंडली के बारे में पूछें।",
    starters: ["मेरा लग्न क्या है?", "अभी कौन सी दशा चल रही है?", "मेरा चंद्र नक्षत्र क्या है?"],
    email: "ईमेल पता",
    sendCode: "साइन-इन कोड भेजें",
    code: "छह अंकों का ईमेल कोड",
    verify: "साइन इन करें",
    sent: "ईमेल में कोड देखें। यह १० मिनट में समाप्त होगा।",
    date: "जन्म तिथि",
    time: "जन्म समय",
    place: "जन्मस्थान",
    select: "जन्मस्थान चुनें",
    consent: "मैं ईमेल, जन्म विवरण और बातचीत हटाने तक सहेजने और उत्तर के लिए प्रश्न, कुंडली के तथ्य और हाल के संदेश OpenAI या Grok को भेजने के लिए सहमत हूँ। यदि पहली सेवा उत्तर न दे सके, तो वही विवरण दूसरी सेवा को भी भेजा जा सकता है।",
    save: "यह कुंडली उपयोग करें",
    question: "आपका प्रश्न",
    send: "भेजें",
    empty: "प्रश्न चुनें या स्वयं पूछें।",
    signout: "साइन आउट",
    deleteAccount: "खाता हटाएँ",
    deleteConfirm: "बातचीत खाता, जन्म विवरण और संदेश हटाएँ? यह वापस नहीं होगा।",
    terms: "उपयोग की शर्तें",
    startOver: "दूसरा ईमेल उपयोग करें",
    busy: "कृपया प्रतीक्षा करें…",
    error: "कुछ गलत हुआ। फिर प्रयास करें।",
    unavailable: "बातचीत सेवा अभी उपलब्ध नहीं है। फिर प्रयास करें।",
    timeout: "उत्तर आने में बहुत समय लगा। फिर प्रयास करें।",
    premium: "बातचीत के लिए विस्तृत कुंडली की पहुँच चाहिए।",
  },
} as const;

function chartHeader(data: ChatData, lang: Lang) {
  const place = PLACES.find((item) => item.id === data.birth?.placeId);
  const placeText = data.chart?.calculatedFor || (place ? placeLabel(place, lang) : "");
  const lagna = lang === "en" ? data.chart?.lagna.en : data.chart?.lagna.ne;
  const nakshatra = lang === "en" ? data.chart?.moonNakshatra.en : data.chart?.moonNakshatra.ne;
  const pada = data.chart?.moonPada == null ? "" : lang === "en" ? String(data.chart.moonPada) : neDigits(data.chart.moonPada);
  const lagnaLabel = lang === "en" ? "Lagna" : lang === "hi" ? "लग्न" : "लग्न";
  const nakLabel = lang === "en" ? "Nakshatra" : lang === "hi" ? "नक्षत्र" : "नक्षत्र";
  return [placeText, lagna ? `${lagnaLabel} ${lagna}` : "", nakshatra ? `${nakLabel} ${nakshatra}${pada ? ` ${pada}` : ""}` : ""].filter(Boolean).join(" · ");
}

async function requestJson(path: string, method = "GET", data?: object, unavailable = "The chat service is temporarily unavailable. Please try again.", lang = "en") {
  const url = `${path}${path.includes("?") ? "&" : "?"}lang=${encodeURIComponent(lang)}`;
  const payload = data ? { ...data, lang } : undefined;
  const response = await fetch(url, {
    method,
    headers: payload ? { "content-type": "application/json" } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
    cache: "no-store",
  });
  return readChatJson(response, unavailable);
}

export function ChatDock({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const emailRef = useRef("");
  const signedInRef = useRef(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("chat-open", open);
    return () => document.body.classList.remove("chat-open");
  }, [open]);
  const [data, setData] = useState<ChatData | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [consent, setConsent] = useState(false);
  const [question, setQuestion] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  emailRef.current = email;
  signedInRef.current = Boolean(data);

  async function load() {
    setLoading(true);
    setError("");
    try {
      let result = await requestJson("/api/chat", "GET", undefined, t.unavailable, lang) as unknown as ChatData;
      const handoff = readKundliChatBirth();
      if (handoff && !sameKundliChatBirth(result.birth, handoff)) {
        await requestJson("/api/chat", "POST", { ...handoff, consent: true }, t.unavailable, lang);
        result = await requestJson("/api/chat", "GET", undefined, t.unavailable, lang) as unknown as ChatData;
      }
      setData(result);
      setDate(result.birth?.date ?? handoff?.date ?? "");
      setTime(result.birth?.time ?? handoff?.time ?? "");
      setPlaceId(result.birth?.placeId ?? handoff?.placeId ?? "");
      setLocked(false);
    } catch (caught) {
      const status = (caught as { status?: number }).status;
      if (status === 401) setData(null);
      else if (status === 403) setLocked(true);
      else setError(caught instanceof Error ? caught.message : t.error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    void load();
    const panel = panelRef.current;
    const focusable = panel?.querySelector<HTMLElement>("button, input, select, textarea");
    focusable?.focus();
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") closeChat();
    }
    function onHandoff() {
      void load();
    }
    document.addEventListener("keydown", onKey);
    window.addEventListener(KUNDLI_CHAT_HANDOFF_EVENT, onHandoff);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(KUNDLI_CHAT_HANDOFF_EVENT, onHandoff);
    };
  }, [open]);

  function trap(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = [...panelRef.current.querySelectorAll<HTMLElement>("button, input, select, textarea")].filter((item) => !item.hasAttribute("disabled"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function resetPendingSignIn() {
    const pendingEmail = emailRef.current;
    setEmail("");
    setCode("");
    setSent(false);
    setError("");
    if (pendingEmail) {
      void fetch("/api/chat/auth/reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: pendingEmail }),
      }).catch(() => undefined);
    }
  }

  function closeChat() {
    setOpen(false);
    if (!signedInRef.current) resetPendingSignIn();
    buttonRef.current?.focus();
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t.error);
    } finally {
      setBusy(false);
    }
  }

  function ask(text: string) {
    const questionText = text.trim();
    if (!questionText || !data?.birth) return;
    void run(async () => {
      const started = await requestJson("/api/chat/message", "POST", { question: questionText, lang }, t.unavailable, lang) as { jobId?: string };
      if (!started.jobId) throw new Error(t.unavailable);
      const deadline = Date.now() + 90_000;
      let result: { status?: string; answer?: string; sources?: number[]; error?: string } | null = null;
      while (Date.now() < deadline) {
        const polled = await requestJson(`/api/chat/message/${started.jobId}`, "GET", undefined, t.unavailable, lang) as { status?: string; answer?: string; sources?: number[]; error?: string };
        if (polled.status === "done" && polled.answer) {
          result = polled;
          break;
        }
        if (polled.status === "failed") throw new Error(polled.error || t.unavailable);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      if (!result?.answer) throw new Error(t.timeout);
      setData({
        ...data,
        messages: [...data.messages, { role: "user", content: questionText, sources: [] }, { role: "assistant", content: result.answer, sources: result.sources ?? [] }],
      });
      setQuestion("");
    });
  }

  return (
    <div className="chat-dock">
      {open ? (
        <div
          ref={panelRef}
          className="chat-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={trap}
        >
          <div className="chat-panel-head">
            <h2 id={titleId}>{t.title}</h2>
            <button type="button" className="chat-close" onClick={closeChat}>
              {t.close}
            </button>
          </div>
          <p className="chat-lead">{t.lead}</p>
          {error ? <p role="alert" className="chat-error">{error}</p> : null}
          {loading ? <p role="status">{t.busy}</p> : null}
          {locked ? <p>{t.premium}</p> : null}
          {!loading && !locked && !data ? (
            <form className="chat-form" onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void run(async () => {
                if (!sent) {
                  await requestJson("/api/chat/auth/request", "POST", { email }, t.unavailable, lang);
                  setSent(true);
                  return;
                }
                await requestJson("/api/chat/auth/verify", "POST", { email, code }, t.unavailable, lang);
                setCode("");
                await load();
              });
            }}>
              <label>{t.email}<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              {sent ? <label>{t.code}<input inputMode="numeric" required value={code} onChange={(event) => setCode(event.target.value)} /></label> : null}
              {sent ? <p>{t.sent}</p> : null}
              <button type="submit" disabled={busy}>{sent ? t.verify : t.sendCode}</button>
              {sent ? <button type="button" className="chat-signout" disabled={busy} onClick={resetPendingSignIn}>{t.startOver}</button> : null}
            </form>
          ) : null}
          {!loading && !locked && data && !data.birth ? (
            <form className="chat-form" onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void run(async () => {
                await requestJson("/api/chat", "POST", { date, time, placeId, consent }, t.unavailable, lang);
                await load();
              });
            }}>
              <label>{t.date}<input type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
              <label>{t.time}<input type="time" required value={time} onChange={(event) => setTime(event.target.value)} /></label>
              <label>{t.place}
                <select required value={placeId} onChange={(event) => setPlaceId(event.target.value)}>
                  <option value="">{t.select}</option>
                  {placeId.startsWith("city:") ? <option value={placeId}>{data?.chart?.calculatedFor || placeId}</option> : null}
                  {PLACES.map((place) => <option key={place.id} value={place.id}>{placeLabel(place, lang)}</option>)}
                </select>
              </label>
              <label className="chat-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />{t.consent}</label>
              <p><Link href="/terms">{t.terms}</Link></p>
              <button type="submit" disabled={busy || !consent}>{t.save}</button>
              <button type="button" className="chat-signout" onClick={() => setConfirmDelete(true)}>{t.deleteAccount}</button>
              {confirmDelete ? (
                <div className="inline-confirm">
                  <p>{t.deleteConfirm}</p>
                  <div className="inline-confirm-actions">
                    <button type="button" onClick={() => void run(async () => {
                      await requestJson("/api/chat", "DELETE", undefined, t.unavailable, lang);
                      setConfirmDelete(false);
                      setData(null);
                      setSent(false);
                      setEmail("");
                    })}>{t.deleteAccount}</button>
                    <button type="button" className="chat-signout" onClick={() => setConfirmDelete(false)}>{lang === "hi" ? "रद्द करें" : lang === "ne" ? "रद्द गर्नुहोस्" : "Cancel"}</button>
                  </div>
                </div>
              ) : null}
            </form>
          ) : null}
          {!loading && !locked && data?.birth ? (
            <>
              <p className="chat-birth">{chartHeader(data, lang)}</p>
              <div className="chat-starters">
                {t.starters.map((starter) => (
                  <button key={starter} type="button" disabled={busy} onClick={() => ask(starter)}>{starter}</button>
                ))}
              </div>
              <div className="chat-log" aria-live="polite">
                {data.messages.length === 0 ? <p>{t.empty}</p> : null}
                {data.messages.map((message, index) => (
                  <div key={`${message.role}-${index}`}>
                    <p className={message.role === "user" ? "chat-user" : "chat-assistant"}>
                      {message.role === "assistant" ? <ChatMarkdown text={message.content} /> : message.content}
                    </p>
                    {message.role === "assistant" ? <ContentReport lang={lang} targetType="chat_answer" targetId={`${data.email}-${index}`} excerpt={message.content.slice(0, 240)} /> : null}
                  </div>
                ))}
              </div>
              <form className="chat-form" onSubmit={(event: FormEvent) => { event.preventDefault(); ask(question); }}>
                <label>{t.question}<textarea maxLength={1000} rows={2} value={question} onChange={(event) => setQuestion(event.target.value)} /></label>
                <button type="submit" disabled={busy || !question.trim()}>{busy ? t.busy : t.send}</button>
              </form>
              <button type="button" className="chat-signout" onClick={() => void run(async () => { await requestJson("/api/chat/auth/signout", "POST", undefined, t.unavailable, lang); setData(null); setSent(false); await load(); })}>{t.signout}</button>
              <button type="button" className="chat-signout" onClick={() => setConfirmDelete(true)}>{t.deleteAccount}</button>
              {confirmDelete ? (
                <div className="inline-confirm">
                  <p>{t.deleteConfirm}</p>
                  <div className="inline-confirm-actions">
                    <button type="button" onClick={() => void run(async () => {
                      await requestJson("/api/chat", "DELETE", undefined, t.unavailable, lang);
                      setConfirmDelete(false);
                      setData(null);
                      setSent(false);
                      setEmail("");
                    })}>{t.deleteAccount}</button>
                    <button type="button" className="chat-signout" onClick={() => setConfirmDelete(false)}>{lang === "hi" ? "रद्द करें" : lang === "ne" ? "रद्द गर्नुहोस्" : "Cancel"}</button>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
      <button
        ref={buttonRef}
        type="button"
        className="chat-fab"
        aria-expanded={open}
        aria-label={open ? t.close : t.open}
        onClick={() => { if (open) closeChat(); else setOpen(true); }}
      >
        <span aria-hidden="true">✦</span>
        <span className="chat-fab-label">{t.ask}</span>
      </button>
    </div>
  );
}
