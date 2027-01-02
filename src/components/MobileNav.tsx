"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { PlacePicker } from "./PlacePicker";
import { moreMenuItems, moreTabIsActive, MOBILE_SECONDARY_TABS, MOBILE_TABS, placeChipLabel, tabIsActive } from "@/lib/mobile-nav";
import type { NavText } from "@/lib/nav";
import { brandName, type Lang } from "@/lib/site";

function NavLabel({ lang, text }: { lang: Lang; text: NavText }) {
  if (lang === "hi") {
    return (
      <span className="nav-bilingual">
        <span className="nav-bilingual-ne">{text.hi}</span>
      </span>
    );
  }
  return (
    <span className="nav-bilingual">
      <span className="nav-bilingual-ne">{text.ne}</span>
      <span className="nav-bilingual-en">({text.en})</span>
    </span>
  );
}

function TabIcon({ name }: { name: "home" | "patro" | "kundli" | "rashifal" | "more" | "lagan" | "festivals" | "matching" | "pandits" | "temples" }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true as const };
  if (name === "home") {
    return <svg {...common}><path d="M4 11.5 12 4l8 7.5" /><path d="M7 10.5V20h10v-9.5" /></svg>;
  }
  if (name === "patro") {
    return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>;
  }
  if (name === "kundli") {
    return <svg {...common}><rect x="4" y="4" width="16" height="16" rx="1.5" /><path d="M4 12h16M12 4v16M4 4l16 16M20 4 4 20" /></svg>;
  }
  if (name === "rashifal") {
    return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></svg>;
  }
  if (name === "lagan") {
    return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></svg>;
  }
  if (name === "festivals") {
    return <svg {...common}><path d="M12 3v4M12 17v4M4.5 7.5l2.8 1.6M16.7 14.9l2.8 1.6M4.5 16.5l2.8-1.6M16.7 9.1l2.8-1.6" /><circle cx="12" cy="12" r="3" /></svg>;
  }
  if (name === "matching") {
    return <svg {...common}><circle cx="9" cy="12" r="4.2" /><circle cx="15" cy="12" r="4.2" /></svg>;
  }
  if (name === "pandits") {
    return <svg {...common}><circle cx="12" cy="8" r="3" /><path d="M5.5 19c1.2-3 3.4-4.5 6.5-4.5S17.3 16 18.5 19" /></svg>;
  }
  if (name === "temples") {
    return <svg {...common}><path d="M4 20h16M6 20V11l6-5 6 5v9M10 20v-5h4v5" /></svg>;
  }
  return <svg {...common}><circle cx="6" cy="12" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="18" cy="12" r="1.4" fill="currentColor" /></svg>;
}

const SECONDARY_ICONS = {
  "/lagan": "lagan",
  "/festivals": "festivals",
  "/matching": "matching",
  "/pandits": "pandits",
  "/temples": "temples",
} as const;

export function MobileNav({
  lang,
  language,
  english,
  nepali,
  hindi,
  placeId,
  placeLabel,
  timeZoneLabel,
  hidePremium = false,
}: {
  lang: Lang;
  language: string;
  english: string;
  nepali: string;
  hindi: string;
  placeId: string;
  placeLabel: string;
  timeZoneLabel: string;
  hidePremium?: boolean;
}) {
  const pathname = usePathname();
  const [placeOpen, setPlaceOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const placeTitleId = useId();
  const moreTitleId = useId();
  const chip = placeChipLabel(placeId, lang);
  const moreItems = moreMenuItems(hidePremium);
  const moreLabel = lang === "hi" ? "और" : lang === "ne" ? "थप" : "More";
  const closeLabel = lang === "hi" ? "बंद करें" : lang === "ne" ? "बन्द गर्नुहोस्" : "Close";
  const doneLabel = lang === "hi" ? "हो गया" : lang === "ne" ? "भयो" : "Done";
  const placeTitle = lang === "hi" ? "स्थान" : lang === "ne" ? "स्थान" : "Place";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setPlaceOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    const open = placeOpen || moreOpen;
    document.body.classList.toggle("mobile-sheet-open", open);
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPlaceOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("mobile-sheet-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [placeOpen, moreOpen]);

  return (
    <div className="site-header-phone">
      <div className="mobile-topbar">
        <Link href="/" className="mobile-brand no-underline" aria-label={brandName(lang)}>
          <Logo compact lang={lang} />
        </Link>
        <button type="button" className="mobile-place-chip" aria-haspopup="dialog" aria-expanded={placeOpen} onClick={() => { setMoreOpen(false); setPlaceOpen((value) => !value); }}>
          {chip}
        </button>
        <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
      </div>

      {mounted ? createPortal(
        <>
          {placeOpen ? (
            <div className="mobile-place-drop" role="presentation" onClick={() => setPlaceOpen(false)}>
              <div
                className="mobile-place-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby={placeTitleId}
                style={{ top: `${Math.round(document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 56)}px` }}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="mobile-place-panel-head">
                  <h2 id={placeTitleId}>{placeTitle}</h2>
                  <button type="button" className="mobile-sheet-close" onClick={() => setPlaceOpen(false)}>{doneLabel}</button>
                </div>
                <PlacePicker lang={lang} placeId={placeId} label={placeLabel} timeZoneLabel={timeZoneLabel} />
              </div>
            </div>
          ) : null}

          {moreOpen ? (
            <div className="mobile-more" role="dialog" aria-modal="true" aria-labelledby={moreTitleId}>
              <div className="mobile-sheet-head">
                <h2 id={moreTitleId}>{moreLabel}</h2>
                <button type="button" className="mobile-sheet-close" onClick={() => setMoreOpen(false)}>{closeLabel}</button>
              </div>
              <nav className="mobile-nav mobile-more-grid" aria-label={moreLabel}>
                {moreItems.map((item) => {
                  const active = tabIsActive(pathname, item.href);
                  return (
                    <Link
                      key={`${item.href}-${item.en}`}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`mobile-nav-link no-underline ${active ? "is-active" : ""}`}
                    >
                      <NavLabel lang={lang} text={item} />
                    </Link>
                  );
                })}
              </nav>
            </div>
          ) : null}

          <nav className="mobile-tabbar" aria-label={lang === "hi" ? "मुख्य" : lang === "ne" ? "मुख्य" : "Primary"}>
            <div className="mobile-tabrow">
              {MOBILE_SECONDARY_TABS.map((tab) => {
                const active = !moreOpen && tabIsActive(pathname, tab.href);
                const short = lang === "hi" ? tab.shortHi : lang === "ne" ? tab.shortNe : tab.shortEn;
                const full = lang === "hi" ? tab.hi : lang === "ne" ? tab.ne : tab.en;
                return (
                  <Link key={tab.href} href={tab.href} aria-label={full} aria-current={active ? "page" : undefined} className={`mobile-tab no-underline ${active ? "is-active" : ""}`}>
                    <TabIcon name={SECONDARY_ICONS[tab.href]} />
                    <span>{short}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mobile-tabrow">
              {MOBILE_TABS.map((tab) => {
                const active = !moreOpen && tabIsActive(pathname, tab.href);
                const short = lang === "hi" ? tab.shortHi : lang === "ne" ? tab.shortNe : tab.shortEn;
                const full = lang === "hi" ? tab.hi : lang === "ne" ? tab.ne : tab.en;
                const icon = tab.href === "/" ? "home" : tab.href === "/patro" ? "patro" : tab.href === "/kundli" ? "kundli" : "rashifal";
                return (
                  <Link key={tab.href} href={tab.href} aria-label={full} aria-current={active ? "page" : undefined} className={`mobile-tab no-underline ${active ? "is-active" : ""}`}>
                    <TabIcon name={icon} />
                    <span>{short}</span>
                  </Link>
                );
              })}
              <button type="button" className={`mobile-tab ${moreOpen || moreTabIsActive(pathname) ? "is-active" : ""}`} aria-expanded={moreOpen} aria-label={moreLabel} onClick={() => { setPlaceOpen(false); setMoreOpen((value) => !value); }}>
                <TabIcon name="more" />
                <span>{moreLabel}</span>
              </button>
            </div>
          </nav>
        </>,
        document.body,
      ) : null}
    </div>
  );
}
