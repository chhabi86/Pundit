"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { PlacePicker } from "./PlacePicker";
import { moreMenuItems, moreTabIsActive, MOBILE_TABS, placeChipLabel, tabIsActive } from "@/lib/mobile-nav";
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

function TabIcon({ name }: { name: "home" | "patro" | "kundli" | "rashifal" | "more" }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true as const };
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
  return <svg {...common}><circle cx="6" cy="12" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="18" cy="12" r="1.4" fill="currentColor" /></svg>;
}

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
        <button type="button" className="mobile-place-chip" aria-haspopup="dialog" aria-expanded={placeOpen} onClick={() => { setMoreOpen(false); setPlaceOpen(true); }}>
          {chip}
        </button>
        <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
      </div>

      {mounted ? createPortal(
        <>
          {placeOpen ? (
            <div className="mobile-sheet" role="presentation" onClick={() => setPlaceOpen(false)}>
              <div className="mobile-sheet-card" role="dialog" aria-modal="true" aria-labelledby={placeTitleId} onClick={(event) => event.stopPropagation()}>
                <div className="mobile-sheet-head">
                  <h2 id={placeTitleId}>{placeTitle}</h2>
                  <button type="button" className="mobile-sheet-close" onClick={() => setPlaceOpen(false)}>{closeLabel}</button>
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
          </nav>
        </>,
        document.body,
      ) : null}
    </div>
  );
}
