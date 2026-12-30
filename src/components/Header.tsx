"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PlacePicker } from "./PlacePicker";
import { ACCOUNT_LINKS, PRIMARY_NAV, type NavItem, type NavText } from "@/lib/nav";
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

function groupActive(pathname: string, items: NavItem[]) {
  return items.some((item) => isActive(pathname, item.href));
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
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerId = useId();

  useEffect(() => {
    setDrawerOpen(false);
    setOpenGroup(null);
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

  useEffect(() => {
    if (!openGroup) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenGroup(null);
    }
    function onPointer(event: MouseEvent) {
      const target = event.target as Node | null;
      if (target && !(target instanceof Element && target.closest(".nav-group"))) setOpenGroup(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [openGroup]);

  const utility = (
    <div className="site-utility">
      <PlacePicker lang={lang} placeId={placeId} label={placeLabel} timeZoneLabel={timeZoneLabel} />
      <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
      <nav className="site-account" aria-label={accountLabel}>
        {ACCOUNT_LINKS.map((item) => (
          <Link key={item.en} href={item.href} className="site-account-link no-underline">
            <NavLabel lang={lang} text={item} />
          </Link>
        ))}
      </nav>
    </div>
  );

  return (
    <header className="site-header sticky top-0 z-30">
      <div className="site-ornament" aria-hidden="true" />
      <div className="shell site-header-bar">
        <Link href="/" className="site-brand no-underline" aria-label={brandName(lang)}>
          <Logo lang={lang} />
        </Link>
        <div className="site-utility-desktop">{utility}</div>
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
      <nav className="shell site-nav-desktop" aria-label="Primary">
        {PRIMARY_NAV.map((entry) => {
          if (entry.kind === "link") {
            const active = isActive(pathname, entry.href);
            return (
              <Link
                key={entry.href}
                href={entry.href}
                aria-current={active ? "page" : undefined}
                className={`nav-bilingual-link no-underline ${active ? "is-active" : ""}`}
              >
                <NavLabel lang={lang} text={entry} />
              </Link>
            );
          }
          const active = groupActive(pathname, entry.items);
          const expanded = openGroup === entry.id;
          const panelId = `nav-${entry.id}`;
          return (
            <div key={entry.id} className={`nav-group ${active ? "is-active" : ""}`}>
              <button
                type="button"
                className={`nav-bilingual-link nav-group-button ${active ? "is-active" : ""}`}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpenGroup((current) => (current === entry.id ? null : entry.id))}
              >
                <NavLabel lang={lang} text={entry} />
              </button>
              {expanded ? (
                <div id={panelId} className="nav-group-panel">
                  {entry.items.map((item) => {
                    const itemActive = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={itemActive ? "page" : undefined}
                        className={`nav-group-link no-underline ${itemActive ? "is-active" : ""}`}
                      >
                        <NavLabel lang={lang} text={item} />
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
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
            {utility}
            <nav aria-label="Primary">
              {PRIMARY_NAV.map((entry) => {
                if (entry.kind === "link") {
                  const active = isActive(pathname, entry.href);
                  return (
                    <Link
                      key={entry.href}
                      href={entry.href}
                      aria-current={active ? "page" : undefined}
                      className={`site-drawer-link no-underline ${active ? "is-active" : ""}`}
                    >
                      <NavLabel lang={lang} text={entry} />
                    </Link>
                  );
                }
                return (
                  <div key={entry.id} className="site-drawer-group">
                    <p className="site-drawer-group-label">
                      <NavLabel lang={lang} text={entry} />
                    </p>
                    {entry.items.map((item) => {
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
                  </div>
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
