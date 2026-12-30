"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PlacePicker } from "./PlacePicker";
import { ACCOUNT_LINKS, PRIMARY_NAV, type NavText } from "@/lib/nav";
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

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({
  lang,
  language,
  english,
  nepali,
  hindi,
  placeId,
  placeLabel,
  timeZoneLabel,
  menuLabel,
  closeMenuLabel,
  accountLabel,
}: {
  lang: Lang;
  language: string;
  english: string;
  nepali: string;
  hindi: string;
  placeId: string;
  placeLabel: string;
  timeZoneLabel: string;
  menuLabel: string;
  closeMenuLabel: string;
  accountLabel: string;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerId = useId();

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const root = drawerRef.current;
    const focusable = () =>
      [...(root?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), select") ?? [])];
    focusable()[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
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
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  const registerLabel = lang === "hi" ? "पंजीकरण" : lang === "ne" ? "दर्ता गर्नुहोस्" : "Register";
  const registerSub = lang === "hi" ? "पंडित · ज्योतिष · मंदिर" : lang === "ne" ? "पण्डित · ज्योतिषी · मन्दिर" : "Pandit · Jyotish · Temple";
  const registerButton = (
    <Link href="/register" className="register-cta no-underline">
      <span className="register-cta-icon" aria-hidden="true">ॐ</span>
      <span className="register-cta-copy">
        <span className="register-cta-label">{registerLabel}</span>
        <span className="register-cta-sub">{registerSub}</span>
      </span>
    </Link>
  );
  const placeAndLanguage = (
    <>
      <PlacePicker lang={lang} placeId={placeId} label={placeLabel} timeZoneLabel={timeZoneLabel} />
      <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
    </>
  );
  const account = (
    <nav className="site-account" aria-label={accountLabel}>
      {ACCOUNT_LINKS.map((item) => (
        <Link key={item.en} href={item.href} className="site-account-link no-underline">
          <NavLabel lang={lang} text={item} />
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="site-header sticky top-0 z-30">
      <div className="site-ornament" aria-hidden="true" />
      <div className="shell site-header-bar">
        <Link href="/" className="site-brand no-underline" aria-label={brandName(lang)}>
          <Logo lang={lang} />
        </Link>
        <div className="site-utility-desktop">
          <div className="site-utility">
            <PlacePicker lang={lang} placeId={placeId} label={placeLabel} timeZoneLabel={timeZoneLabel} />
            {registerButton}
            <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
            {account}
          </div>
        </div>
        <div className="site-register-mobile">{registerButton}</div>
        <button
          ref={menuButtonRef}
          type="button"
          className="site-menu-button"
          aria-expanded={drawerOpen}
          aria-controls={drawerId}
          onClick={() => setDrawerOpen((open) => !open)}
        >
          {drawerOpen ? closeMenuLabel : menuLabel}
        </button>
      </div>
      <div className="shell site-utility-mobile">
        {placeAndLanguage}
      </div>
      <nav className="shell site-nav-desktop" aria-label="Primary">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`nav-bilingual-link no-underline ${active ? "is-active" : ""}`}
            >
              <NavLabel lang={lang} text={item} />
            </Link>
          );
        })}
      </nav>
      {drawerOpen ? createPortal(
        <div className="site-drawer" id={drawerId} ref={drawerRef} role="dialog" aria-modal="true" aria-label={menuLabel}>
          <button type="button" className="site-drawer-backdrop" aria-label={closeMenuLabel} onClick={() => setDrawerOpen(false)} />
          <div className="site-drawer-panel">
            <div className="site-drawer-head">
              <p>{menuLabel}</p>
              <button type="button" className="site-menu-button" onClick={() => setDrawerOpen(false)}>
                {closeMenuLabel}
              </button>
            </div>
            <div className="site-drawer-register">{registerButton}</div>
            <div className="site-utility">
              {placeAndLanguage}
              {account}
            </div>
            <nav aria-label="Primary">
              {PRIMARY_NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`site-drawer-link no-underline ${active ? "is-active" : ""}`}
                  >
                    <NavLabel lang={lang} text={item} />
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>,
        document.body,
      ) : null}
    </header>
  );
}
